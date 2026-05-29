import type { Stats } from '../lib/api';

interface SidebarProps {
  stats: Stats | null;
}

export function Sidebar({ stats }: SidebarProps) {
  const fwEntries = stats
    ? Object.entries(stats.frameworks).sort((a, b) => b[1] - a[1])
    : [];
  const maxFw = fwEntries.length > 0 ? fwEntries[0][1] : 1;

  return (
    <div className="space-y-6">
      {/* Frameworks */}
      <div className="rounded-lg border border-border bg-card">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">Frameworks</h2>
        </div>
        <div className="p-5 space-y-3">
          {fwEntries.length === 0 ? (
            <p className="text-xs text-muted-foreground">No data</p>
          ) : (
            fwEntries.map(([fw, count]) => (
              <div key={fw} className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-foreground capitalize">{fw}</span>
                  <span className="text-xs text-muted-foreground">{count} traces</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-secondary">
                  <div
                    className="h-1.5 rounded-full bg-foreground"
                    style={{ width: `${(count / maxFw) * 100}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Intents */}
      <div className="rounded-lg border border-border bg-card">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">Top Intents</h2>
        </div>
        <div className="p-5 space-y-3">
          {!stats || stats.top_intents.length === 0 ? (
            <p className="text-xs text-muted-foreground">No data</p>
          ) : (
            stats.top_intents.map((item) => (
              <div key={item.intent} className="flex justify-between items-center">
                <span className="text-xs font-medium text-foreground">
                  {item.intent.replace(/_/g, ' ')}
                </span>
                <span className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground border border-border">
                  {item.count}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Sentiments */}
      <div className="rounded-lg border border-border bg-card">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">Sentiments</h2>
        </div>
        <div className="p-5 space-y-3">
          {!stats || stats.sentiments.length === 0 ? (
            <p className="text-xs text-muted-foreground">No data</p>
          ) : (
            stats.sentiments.map((s) => {
              const dotColor =
                s.sentiment === 'happy'
                  ? 'bg-emerald-500'
                  : s.sentiment === 'frustrated'
                    ? 'bg-red-500'
                    : 'bg-amber-500';
              return (
                <div key={s.sentiment} className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                    <span className="text-xs font-medium text-foreground capitalize">{s.sentiment}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{s.count}</span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
