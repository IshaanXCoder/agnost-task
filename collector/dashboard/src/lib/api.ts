export interface Stats {
  total_events: number;
  error_count: number;
  success_rate: number;
  frameworks: Record<string, number>;
  top_intents: { intent: string; count: number }[];
  sentiments: { sentiment: string; count: number }[];
}

export interface Session {
  session_id: string;
  user_id: string;
  agent_name: string;
  started_at: number;
  created_at: number;
}

export interface Event {
  event_id: string;
  session_id: string;
  parent_event_id: string;
  framework: string;
  model: string;
  user_message: string;
  assistant_reply: string;
  prompt_tokens: number;
  completion_tokens: number;
  latency_ms: number;
  intent: string | null;
  sentiment: string | null;
  confidence: number | null;
  timestamp: number;
  status: string;
}

const BASE = '';

export async function fetchStats(): Promise<Stats> {
  const res = await fetch(`${BASE}/api/stats`);
  return res.json();
}

export async function fetchSessions(): Promise<Session[]> {
  const res = await fetch(`${BASE}/api/sessions`);
  return res.json();
}

export async function fetchSessionEvents(sessionId: string): Promise<Event[]> {
  const res = await fetch(`${BASE}/api/sessions/${sessionId}/events`);
  return res.json();
}
