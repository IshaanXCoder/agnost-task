# Agnost -- System Architecture

Agnost is a unified AI agent telemetry and observability platform. It captures OpenTelemetry spans from AI framework calls, normalizes them into a unified schema, stores them in a local database, classifies user intents, and presents everything on a live web dashboard.

## 1. Architecture Overview

### Current System Design
![Current Architecture](./current%20archi.png)

### Optimised Production Design
![Optimised Architecture](./optimised%20architecutre.png)

### Collector (Server Side)

The collector is a single Hono server on port 4318 with four responsibilities:

1. **OTLP Receiver** -- Accepts JSON OTLP trace payloads and returns immediately
2. **Span Normalizer** -- Translates framework-specific span attributes into a unified `NormalizedEvent` schema using a two-pass algorithm
3. **Persistence** -- SQLite database with WAL mode for concurrent reads
4. **Dashboard** -- Serves a pre-built React SPA for real-time visualization

### 2. Intent Classifier

A background job running every 5 seconds that classifies unclassified events using deterministic keyword matching:

| Keywords | Intent | Sentiment | Confidence |
|----------|--------|-----------|------------|
| "refund", "money back" | `refund_request` | `frustrated` | 0.9 |
| "feature", "add", "can it" | `feature_request` | `neutral` | 0.8 |
| "error", "broken", "not working" | `bug_report` | `frustrated` | 0.85 |
| "love", "amazing", "great" | `positive_feedback` | `happy` | 0.95 |
| (default) | `general_inquiry` | `neutral` | 0.5 |

## 3. API Endpoints

All endpoints are served on `localhost:4318`.

### Trace Ingestion

| Method | Path | Request Body | Response | Description |
|--------|------|-------------|----------|-------------|
| `POST` | `/v1/traces` | JSON OTLP payload (`{resourceSpans: [...]}`) | `200 {message: "Traces received"}` | Accepts OpenTelemetry trace spans. Returns immediately; processing is asynchronous via `setImmediate()`. Returns `400` for invalid JSON. |

### Query API

| Method | Path | Response | Description |
|--------|------|----------|-------------|
| `GET` | `/api/stats` | `Stats` object | Returns aggregate statistics: `total_events`, `error_count`, `success_rate`, `frameworks` (breakdown), `top_intents` (top 5), `sentiments`. |
| `GET` | `/api/sessions` | `Session[]` | Returns the 50 most recent sessions ordered by `started_at DESC`. Each session includes `session_id`, `user_id`, `agent_name`, `started_at`, `created_at`. |
| `GET` | `/api/sessions/:id/events` | `Event[]` | Returns all events for a given session ordered by `timestamp ASC`. |

## 4. Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `GEMINI_API_KEY` | Google Gemini API key for Vercel AI demo | (required to be in ./examples/vercel-ai-demo) |

## 5.  NPM Workspace Commands

| Script | Command | Description |
|--------|---------|-------------|
| Build all | `npm run build` | Builds collector dashboard + all SDK packages |
| Dev collector | `npm run dev:collector` | Starts collector + dashboard on port 4318 |
| Dev Vercel demo | `npm run dev:vercel` | Runs Vercel AI demo (Gemini) |
| Dev OpenAI demo | `npm run dev:openai` | Runs OpenAI demo (GPT-4o-mini) |
| Dev Mastra demo | `npm run dev:mastra` | Runs Mastra demo |
