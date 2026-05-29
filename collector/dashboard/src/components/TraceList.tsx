import { useState } from 'react';
import type { Event } from '../lib/api';
import { timeAgo, truncate, FW_COLORS } from '../lib/utils';

interface TraceListProps {
  events: Event[];
}

export function TraceList({ events }: TraceListProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (events.length === 0) {
    return (
      <div className="lg:col-span-2 rounded-lg border border-border bg-card flex flex-col">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Recent Traces</h2>
          <span className="text-xs text-muted-foreground">0 events</span>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center py-12 text-muted-foreground">
          <svg className="w-8 h-8 mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.231l4.775 1.197M3 1h18.174a1.231 1.231 0 011.23 1.231V18.539a1.231 1.231 0 01-1.23 1.231H3A1.231 1.231 0 011.77 18.539V2.231A1.231 1.231 0 013 1z" />
          </svg>
          <p className="text-xs">Waiting for telemetry</p>
          <p className="text-xs mt-1 opacity-50">Run an example to start collecting traces</p>
        </div>
      </div>
    );
  }

  return (
    <div className="lg:col-span-2 rounded-lg border border-border bg-card flex flex-col">
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground">Recent Traces</h2>
        <span className="text-xs text-muted-foreground">{events.length} events</span>
      </div>
      <div className="flex-1 overflow-y-auto p-5 space-y-3 max-h-[600px]">
        {events.map((ev) => {
          const fwClass = FW_COLORS[ev.framework] || FW_COLORS.unknown;
          const isExpanded = expanded.has(ev.event_id);

          return (
            <div key={ev.event_id} className="rounded-lg border border-border bg-card p-4 space-y-3">
              <div className="flex justify-between items-start gap-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`inline-flex items-center rounded-md border border-border px-2 py-0.5 text-[10px] font-medium text-muted-foreground ${fwClass}`}>
                    {ev.framework}
                  </span>
                  {ev.intent && (
                    <span className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground border border-border uppercase tracking-wide">
                      {ev.intent.replace(/_/g, ' ')}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-[11px] text-muted-foreground flex-shrink-0">
                  <span>{ev.latency_ms}ms</span>
                  <span>{timeAgo(ev.timestamp)}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex gap-3">
                  <span className="text-[11px] font-medium text-muted-foreground whitespace-nowrap w-16 pt-0.5">User</span>
                  <span className="text-xs text-foreground leading-relaxed">{truncate(ev.user_message, 200)}</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-[11px] font-medium text-muted-foreground whitespace-nowrap w-16 pt-0.5">Agent</span>
                  <span className="text-xs text-foreground leading-relaxed">{truncate(ev.assistant_reply, 200)}</span>
                </div>
              </div>

              <div className="border-t border-border mt-1 pt-1">
                <button
                  onClick={() => toggle(ev.event_id)}
                  className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground transition-colors select-none"
                >
                  <svg
                    className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                  View JSON
                </button>
                {isExpanded && (
                  <pre className="mt-2 p-3 rounded-md bg-secondary text-[11px] text-foreground overflow-x-auto max-h-64 overflow-y-auto font-mono leading-relaxed">
                    {JSON.stringify(ev, null, 2)}
                  </pre>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
