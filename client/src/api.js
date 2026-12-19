const call = async (url, opts = {}) => {
  const res = await fetch('/api/sprints' + url, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};

export const api = {
  list: () => call(''),
  create: (body) => call('', { method: 'POST', body: JSON.stringify(body) }),
  remove: (id) => call(`/${id}`, { method: 'DELETE' }),
  addTask: (id, title) => call(`/${id}/tasks`, { method: 'POST', body: JSON.stringify({ title }) }),
  toggleTask: (id, taskId) => call(`/${id}/tasks/${taskId}`, { method: 'PATCH' }),
  removeTask: (id, taskId) => call(`/${id}/tasks/${taskId}`, { method: 'DELETE' }),
};