import { useEffect, useState } from 'react';
import { api } from './api';
import StatsBar from './StatsBar';
import SprintForm from './SprintForm';
import SprintCard from './SprintCard';

const FILTERS = ['all', 'active', 'completed', 'overdue'];

export default function App() {
  const [sprints, setSprints] = useState([]);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setSprints(await api.list());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const run = async (fn) => {
    try {
      setError('');
      await fn();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  };

  const replace = (updated) => setSprints((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));

  const actions = {
    create: (body) => run(async () => { await api.create(body); await load(); }),
    remove: (id) => run(async () => { await api.remove(id); await load(); }),
    addTask: (id, title) => run(async () => replace(await api.addTask(id, title))),
    toggle: (id, taskId) => run(async () => replace(await api.toggleTask(id, taskId))),
    removeTask: (id, taskId) => run(async () => replace(await api.removeTask(id, taskId))),
  };

  const visible = filter === 'all' ? sprints : sprints.filter((s) => s.status === filter);

  return (
    <main>
      <h1>SkillSprint</h1>
      <p className="tagline">Turn learning goals into deadlines you can finish.</p>

      <StatsBar sprints={sprints} />
      <SprintForm onCreate={actions.create} />

      {error && (
        <p className="error" role="alert">
          {error} <button className="ghost" onClick={() => setError('')}>dismiss</button>
        </p>
      )}

      <div className="filters">
        {FILTERS.map((f) => (
          <button key={f} className={f === filter ? 'on' : ''} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>

      {loading && <p className="muted">Loading sprints...</p>}
      {!loading && visible.length === 0 && (
        <p className="muted">{sprints.length ? `No ${filter} sprints.` : 'No sprints yet. Start your first one above.'}</p>
      )}

      {visible.map((s) => (
        <SprintCard key={s._id} sprint={s} actions={actions} />
      ))}
    </main>
  );
}