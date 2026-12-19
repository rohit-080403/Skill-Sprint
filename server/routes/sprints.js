import { Router } from 'express';
import Sprint from '../models/Sprint.js';
import { httpError } from '../middleware/error.js';

const router = Router();
const STATUSES = ['active', 'completed', 'overdue'];

const find = async (id) => {
  const sprint = await Sprint.findById(id);
  if (!sprint) throw httpError(404, 'Sprint not found');
  return sprint;
};

router.get('/', async (req, res) => {
  const { status } = req.query;
  if (status && !STATUSES.includes(status)) throw httpError(400, 'Invalid status filter');
  const sprints = await Sprint.find().sort({ deadline: 1 });
  res.json(status ? sprints.filter((s) => s.status === status) : sprints);
});

router.post('/', async (req, res) => {
  const { title, category, deadline } = req.body;
  res.status(201).json(await Sprint.create({ title, category, deadline }));
});

router.get('/:id', async (req, res) => res.json(await find(req.params.id)));

router.delete('/:id', async (req, res) => {
  const sprint = await find(req.params.id);
  await sprint.deleteOne();
  res.status(204).end();
});

router.post('/:id/tasks', async (req, res) => {
  const sprint = await find(req.params.id);
  sprint.tasks.push({ title: req.body?.title });
  await sprint.save();
  res.status(201).json(sprint);
});

router.patch('/:id/tasks/:taskId', async (req, res) => {
  const sprint = await find(req.params.id);
  const task = sprint.tasks.id(req.params.taskId);
  if (!task) throw httpError(404, 'Task not found');
  task.done = !task.done;
  await sprint.save();
  res.json(sprint);
});

router.delete('/:id/tasks/:taskId', async (req, res) => {
  const sprint = await find(req.params.id);
  if (!sprint.tasks.id(req.params.taskId)) throw httpError(404, 'Task not found');
  sprint.tasks.pull(req.params.taskId);
  await sprint.save();
  res.json(sprint);
});

router.post('/', async (req, res) => {
  const { title, category, deadline } = req.body ?? {};
  res.status(201).json(await Sprint.create({ title, category, deadline }));
});


export default router;