import { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { Metrics } from './components/Metrics';
import { TraceList } from './components/TraceList';
import { Sidebar } from './components/Sidebar';
import { fetchStats, fetchSessions, fetchSessionEvents } from './lib/api';
import type { Stats, Event } from './lib/api';

export default function App() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [events, setEvents] = useState<Event[]>([]);

  const load = useCallback(async () => {
    try {
      const s = await fetchStats();
      setStats(s);

      const sessions = await fetchSessions();
      const allEvents: Event[] = [];
      for (const session of sessions) {
        const sessionEvents = await fetchSessionEvents(session.session_id);
        allEvents.push(...sessionEvents);
      }
      allEvents.sort((a, b) => b.timestamp - a.timestamp);
      setEvents(allEvents);
    } catch (err) {
      console.error('Failed to fetch dashboard data', err);
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 3000);
    return () => clearInterval(interval);
  }, [load]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <Header onRefresh={load} />
      <Metrics stats={stats} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <TraceList events={events} />
        <Sidebar stats={stats} />
      </div>
    </div>
  );
}
