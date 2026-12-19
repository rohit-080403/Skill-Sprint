import { useState } from 'react';
import { dueLabel } from './utils';

export default function SprintCard({ sprint, actions }) {
  const [task, setTask] = useState('');
  const id = sprint._id;

  const add = async (e) => {
    e.preventDefault();
    if (!task.trim()) return;
    const ok = await actions.addTask(id, task);
    if (ok) setTask('');
  };

  const remove = () => {
    if (window.confirm(`Delete "${sprint.title}"?`)) actions.remove(id);
  };

  return (
    <section className={`card ${sprint.status}`}>
      <header>
        <h3>{sprint.title}</h3>
        <span className="badge">{sprint.category}</span>
        <span className={`badge ${sprint.status}`}>{sprint.status}</span>
        <button className="ghost" onClick={remove} aria-label="Delete sprint">
          Delete
        </button>
      </header>

      <small className="due">{dueLabel(sprint.deadline, sprint.status)}</small>

      <div className="bar" role="progressbar" aria-valuenow={sprint.progress} aria-valuemin="0" aria-valuemax="100">
        <div style={{ width: `${sprint.progress}%` }} />
      </div>
      <small>
        {sprint.progress}% complete ({sprint.tasks.filter((t) => t.done).length}/{sprint.tasks.length} tasks)
      </small>

      <ul>
        {sprint.tasks.map((t) => (
          <li key={t._id}>
            <label className={t.done ? 'done' : ''}>
              <input type="checkbox" checked={t.done} onChange={() => actions.toggle(id, t._id)} />
              {t.title}
            </label>
            <button className="ghost" onClick={() => actions.removeTask(id, t._id)} aria-label="Remove task">
              ✕
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={add} className="task-form">
        <input placeholder="Add a task and press Enter" value={task} onChange={(e) => setTask(e.target.value)} />
      </form>
    </section>
  );
}