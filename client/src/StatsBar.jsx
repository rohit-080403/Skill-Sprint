export default function StatsBar({ sprints }) {
  const count = (s) => sprints.filter((x) => x.status === s).length;
  const stats = [
    ['Total', sprints.length, 'total'],
    ['Active', count('active'), 'active'],
    ['Completed', count('completed'), 'completed'],
    ['Overdue', count('overdue'), 'overdue'],
  ];

  return (
    <div className="stats">
      {stats.map(([label, value, cls]) => (
        <div key={label} className={`stat ${cls}`}>
          <strong>{value}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}