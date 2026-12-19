const DAY = 86400000;

export const dueLabel = (deadline, status) => {
  if (status === 'completed') return 'Completed';
  const due = Date.parse(deadline.slice(0, 10));
  const today = Date.parse(new Date().toISOString().slice(0, 10));
  const diff = Math.round((due - today) / DAY);
  if (diff < 0) return `Overdue by ${-diff} day${diff === -1 ? '' : 's'}`;
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Due tomorrow';
  return `Due in ${diff} days`;
};