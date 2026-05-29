import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { processOtlpPayload } from './normalizer.js';
import { getStats, getSessions, getSessionEvents, insertEvent } from './db.js';
import { startClassifierJob } from './classifier.js';

const app = new Hono();

app.post('/v1/traces', async (c) => {
  try {
    const payload = await c.req.json();

    setImmediate(() => {
      try {
        const events = processOtlpPayload(payload);
        for (const event of events) {
          insertEvent(event);
        }
      } catch (err) {
        console.error('Error processing background OTLP payload:', err);
      }
    });

    return c.json({ message: 'Traces received' }, 200);
  } catch (error) {
    console.error('Invalid OTLP payload:', error);
    return c.json({ error: 'Invalid JSON payload' }, 400);
  }
});

app.get('/api/stats', (c) => {
  const stats = getStats();
  return c.json(stats);
});

app.get('/api/sessions', (c) => {
  const sessions = getSessions();
  return c.json(sessions);
});

app.get('/api/sessions/:id/events', (c) => {
  const id = c.req.param('id');
  const events = getSessionEvents(id);
  return c.json(events);
});

app.use('/*', serveStatic({ root: './public' }));

app.get('*', (c) => {
  return c.html(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Agnost — Agent Dashboard</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/index.js"></script>
</body>
</html>`);
});

const port = 4318;
console.log(`Starting local Agnost collector on port ${port}...`);

startClassifierJob(5000);

serve({
  fetch: app.fetch,
  port,
  hostname: '0.0.0.0',
});
