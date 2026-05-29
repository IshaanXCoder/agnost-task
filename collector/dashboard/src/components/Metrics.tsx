import type { Stats } from '../lib/api';

interface MetricsProps {
  stats: Stats | null;
}

export function Metrics({ stats }: MetricsProps) {
  const items = [
    { label: 'Total Events', value: stats?.total_events ?? '-' },
    { label: 'Frameworks', value: stats ? Object.keys(stats.frameworks).length : '-' },
    {
      label: 'Success Rate',
      value: stats ? `${stats.success_rate}%` : '-',
      highlight: stats && stats.success_rate !== 100,
    },
    { label: 'Port', value: 4318 },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-lg border border-border bg-card p-5 space-y-1">
          <p className="text-xs font-medium text-muted-foreground">{item.label}</p>
          <p className={`text-2xl font-bold ${item.highlight ? 'text-red-400' : 'text-foreground'}`}>
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}
