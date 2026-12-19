import { useState } from 'react';

const CATEGORIES = ['ML', 'Web', 'DSA', 'Cloud', 'Other'];
const empty = { title: '', category: 'ML', deadline: '' };

export default function SprintForm({ onCreate }) {
  const [form, setForm] = useState(empty);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const ready = form.title.trim().length >= 3 && form.deadline;

  const submit = async (e) => {
    e.preventDefault();
    const ok = await onCreate(form);
    if (ok) setForm(empty);
  };

  return (
    <form onSubmit={submit} className="form">
      <input
        placeholder="New skill goal, e.g. Learn MLflow"
        value={form.title}
        onChange={set('title')}
        aria-label="Sprint title"
      />
      <select value={form.category} onChange={set('category')} aria-label="Category">
        {CATEGORIES.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <input type="date" value={form.deadline} onChange={set('deadline')} aria-label="Deadline" />
      <button className="primary" disabled={!ready}>
        Start sprint
      </button>
    </form>
  );
}