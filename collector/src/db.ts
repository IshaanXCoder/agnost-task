import Database from 'better-sqlite3';
import path from 'path';
import { NormalizedEvent } from './normalizer.js';

const dbPath = path.resolve(process.cwd(), 'agnost.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    session_id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    agent_name TEXT NOT NULL,
    started_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS events (
    event_id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES sessions(session_id),
    parent_event_id TEXT,
    framework TEXT NOT NULL,
    model TEXT NOT NULL,
    user_message TEXT NOT NULL DEFAULT '',
    assistant_reply TEXT NOT NULL DEFAULT '',
    prompt_tokens INTEGER NOT NULL DEFAULT 0,
    completion_tokens INTEGER NOT NULL DEFAULT 0,
    latency_ms INTEGER NOT NULL DEFAULT 0,
    intent TEXT,
    sentiment TEXT,
    confidence REAL,
    timestamp INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'success'
  );

  CREATE INDEX IF NOT EXISTS idx_events_session ON events(session_id);
  CREATE INDEX IF NOT EXISTS idx_events_intent ON events(intent);
  CREATE INDEX IF NOT EXISTS idx_events_timestamp ON events(timestamp);
`);

const insertSession = db.prepare(`
  INSERT OR IGNORE INTO sessions (session_id, user_id, agent_name, started_at, created_at)
  VALUES (?, ?, ?, ?, ?)
`);

const insertEventStmt = db.prepare(`
  INSERT OR IGNORE INTO events (event_id, session_id, parent_event_id, framework, model,
    user_message, assistant_reply, prompt_tokens, completion_tokens,
    latency_ms, intent, sentiment, confidence, timestamp, status)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const getUnclassifiedStmt = db.prepare(`
  SELECT event_id, user_message FROM events
  WHERE intent IS NULL AND user_message != ''
  LIMIT 100
`);

const updateClassificationStmt = db.prepare(`
  UPDATE events SET intent = ?, sentiment = ?, confidence = ? WHERE event_id = ?
`);

const getStatsStmt = db.prepare(`SELECT COUNT(*) as total FROM events`);
const getErrorCountStmt = db.prepare(`SELECT COUNT(*) as total FROM events WHERE status = 'error'`);
const getFrameworksStmt = db.prepare(`SELECT framework, COUNT(*) as count FROM events GROUP BY framework`);
const getIntentsStmt = db.prepare(`SELECT intent, COUNT(*) as count FROM events WHERE intent IS NOT NULL GROUP BY intent ORDER BY count DESC LIMIT 5`);
const getSentimentsStmt = db.prepare(`SELECT sentiment, COUNT(*) as count FROM events WHERE sentiment IS NOT NULL GROUP BY sentiment`);

const getSessionsStmt = db.prepare(`SELECT * FROM sessions ORDER BY started_at DESC LIMIT 50`);
const getSessionEventsStmt = db.prepare(`SELECT * FROM events WHERE session_id = ? ORDER BY timestamp ASC`);

export function insertEvent(event: NormalizedEvent) {
  insertSession.run(event.session_id, event.user_id, event.framework, event.timestamp, event.timestamp);
  insertEventStmt.run(
    event.event_id, event.session_id, event.parent_event_id || '',
    event.framework, event.model, event.user_message || '', event.assistant_reply || '',
    event.prompt_tokens || 0, event.completion_tokens || 0,
    event.latency_ms || 0, null, null, null,
    event.timestamp, event.status || 'success'
  );
}

export function getUnclassifiedEvents() {
  return getUnclassifiedStmt.all() as { event_id: string; user_message: string }[];
}

export function updateEventClassification(event_id: string, classification: { intent: string, sentiment: string, confidence: number }) {
  updateClassificationStmt.run(classification.intent, classification.sentiment, classification.confidence, event_id);
}

export function getStats() {
  const total = (getStatsStmt.get() as any).total;
  const errorCount = (getErrorCountStmt.get() as any).total;
  const successRate = total > 0 ? Math.round(((total - errorCount) / total) * 100) : 100;

  const frameworkRows = getFrameworksStmt.all() as { framework: string; count: number }[];
  const frameworks: Record<string, number> = {};
  for (const row of frameworkRows) {
    frameworks[row.framework] = row.count;
  }

  const intentRows = getIntentsStmt.all() as { intent: string; count: number }[];
  const top_intents = intentRows.map(r => ({ intent: r.intent, count: r.count }));

  const sentimentRows = getSentimentsStmt.all() as { sentiment: string; count: number }[];
  const sentiments = sentimentRows.map(r => ({ sentiment: r.sentiment, count: r.count }));

  return {
    total_events: total,
    error_count: errorCount,
    success_rate: successRate,
    frameworks,
    top_intents,
    sentiments
  };
}

export function getSessions() {
  return getSessionsStmt.all();
}

export function getSessionEvents(session_id: string) {
  return getSessionEventsStmt.all(session_id);
}
