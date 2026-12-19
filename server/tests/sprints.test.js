import 'dotenv/config';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';
import Sprint from '../models/Sprint.js';

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI, { dbName: 'skillsprint_test' });
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

beforeEach(() => Sprint.deleteMany({}));

const valid = { title: 'Learn MLflow', category: 'ML', deadline: '2999-01-01' };
const create = (over = {}) => request(app).post('/api/sprints').send({ ...valid, ...over });
const addTask = (id, title = 'Read docs') => request(app).post(`/api/sprints/${id}/tasks`).send({ title });
const toggle = (id, taskId) => request(app).patch(`/api/sprints/${id}/tasks/${taskId}`);

test('health check works', async () => {
  const res = await request(app).get('/api/health');
  expect(res.status).toBe(200);
  expect(res.body.ok).toBe(true);
});

test('creates a sprint with progress 0 and status active', async () => {
  const res = await create();
  expect(res.status).toBe(201);
  expect(res.body.progress).toBe(0);
  expect(res.body.status).toBe('active');
});

test('rejects short title and missing deadline', async () => {
  const res = await request(app).post('/api/sprints').send({ title: 'ab' });
  expect(res.status).toBe(400);
  expect(res.body.message).toMatch(/Title/);
  expect(res.body.message).toMatch(/Deadline/);
});

test('ignores fields that are not whitelisted', async () => {
  const res = await create({ tasks: [{ title: 'sneaky', done: true }] });
  expect(res.body.tasks).toHaveLength(0);
});

test('rejects invalid JSON body', async () => {
  const res = await request(app).post('/api/sprints').set('Content-Type', 'application/json').send('{bad');
  expect(res.status).toBe(400);
  expect(res.body.message).toBe('Invalid JSON body');
});

test('toggling the only task completes the sprint, toggling again reverts it', async () => {
  const { body: sprint } = await create();
  const { body: withTask } = await addTask(sprint._id);
  const done = await toggle(sprint._id, withTask.tasks[0]._id);
  expect(done.body.progress).toBe(100);
  expect(done.body.status).toBe('completed');
  const undone = await toggle(sprint._id, withTask.tasks[0]._id);
  expect(undone.body.progress).toBe(0);
  expect(undone.body.status).toBe('active');
});

test('progress is rounded (1 of 3 tasks = 33)', async () => {
  const { body: sprint } = await create();
  await addTask(sprint._id, 'one');
  await addTask(sprint._id, 'two');
  const { body } = await addTask(sprint._id, 'three');
  const res = await toggle(sprint._id, body.tasks[0]._id);
  expect(res.body.progress).toBe(33);
});

test('rejects empty task title', async () => {
  const { body: sprint } = await create();
  const res = await addTask(sprint._id, '   ');
  expect(res.status).toBe(400);
});

test('past deadline is overdue, but due today is still active', async () => {
  const past = await create({ deadline: '2020-01-01' });
  expect(past.body.status).toBe('overdue');
  const today = await create({ deadline: new Date().toISOString().slice(0, 10) });
  expect(today.body.status).toBe('active');
});

test('completed sprint stays completed even if the deadline passed', async () => {
  const { body: sprint } = await create({ deadline: '2020-01-01' });
  const { body } = await addTask(sprint._id);
  const res = await toggle(sprint._id, body.tasks[0]._id);
  expect(res.body.status).toBe('completed');
});

test('lists sprints and filters by status', async () => {
  await create();
  await create({ title: 'Old goal', deadline: '2020-01-01' });
  const all = await request(app).get('/api/sprints');
  expect(all.body).toHaveLength(2);
  const overdue = await request(app).get('/api/sprints?status=overdue');
  expect(overdue.body).toHaveLength(1);
  expect(overdue.body[0].title).toBe('Old goal');
});

test('rejects an invalid status filter', async () => {
  const res = await request(app).get('/api/sprints?status=nonsense');
  expect(res.status).toBe(400);
});

test('returns 400 for a bad id and 404 for a missing one', async () => {
  const bad = await request(app).get('/api/sprints/123');
  expect(bad.status).toBe(400);
  const missing = await request(app).get(`/api/sprints/${new mongoose.Types.ObjectId()}`);
  expect(missing.status).toBe(404);
});

test('deletes a sprint', async () => {
  const { body: sprint } = await create();
  const del = await request(app).delete(`/api/sprints/${sprint._id}`);
  expect(del.status).toBe(204);
  const again = await request(app).get(`/api/sprints/${sprint._id}`);
  expect(again.status).toBe(404);
});

test('removes a task and returns 404 for an unknown task', async () => {
  const { body: sprint } = await create();
  const { body } = await addTask(sprint._id);
  const res = await request(app).delete(`/api/sprints/${sprint._id}/tasks/${body.tasks[0]._id}`);
  expect(res.body.tasks).toHaveLength(0);
  const missing = await request(app).delete(`/api/sprints/${sprint._id}/tasks/${new mongoose.Types.ObjectId()}`);
  expect(missing.status).toBe(404);
});

test('unknown route returns 404', async () => {
  const res = await request(app).get('/api/nothing');
  expect(res.status).toBe(404);
});

test('rejects an invalid date with a friendly message', async () => {
  const res = await create({ deadline: 'not-a-date' });
  expect(res.status).toBe(400);
  expect(res.body.message).toBe('Invalid value for deadline');
});