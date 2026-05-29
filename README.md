# Agnost AI Integration Layer



## Quick Start

```bash
git clone <repo-url> && cd agnost-task
npm install                              # installs all workspace packages
npm run dev:collector                    # starts collector/dashboard access on localhost:4318
npm run dev:vercel                       # run an example (or mastra/openai, add env keys accoridngly. i've persoanlly tested on vercel only)
```

Open `http://localhost:4318` for a live dashboard.

## Examples
![Terminal Screenshot](./SS1.png)
![Dashboard Screenshot](./SS2.png)

## Integration Guides

All packages live in this monorepo as npm workspaces. Import them by name after `npm install`.

### Vercel AI SDK

```ts
import { setupAgnost, withAgnost } from '@agnost-task/vercel-ai';
import { generateText } from 'ai';

// 1. Initialize once at startup
const sdk = setupAgnost();

// 2. Pass telemetry context to each call
const { text } = await generateText({
  model: google('gemini-2.5-flash'),
  prompt: 'Hello world',
  experimental_telemetry: withAgnost('session-123', 'user-456'),
});

await sdk.shutdown(); // flush before exit
```

`withAgnost(sessionId, userId)` returns a config object for Vercel AI's `experimental_telemetry`. All `ai.*` spans are auto-instrumented.

### OpenAI SDK
```ts
import { setupAgnost, withAgnostContext } from '@agnost-task/openai';
import OpenAI from 'openai';

// initialise
setupAgnost();

const openai = new OpenAI();

const response = await withAgnostContext(
  { sessionId: 'session-123', userId: 'user-456' },
  async () => openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: 'Hello world' }],
  })
);
```

Uses OpenInference auto-instrumentation - all `openai.chat.completions` calls are captured. `withAgnostContext` attaches `sessionId` and `userId` via OTel context.

### Mastra

```ts
import { Mastra } from '@mastra/core';
import { setupAgnost } from '@agnost-task/mastra';

const mastra = new Mastra({
  observability: setupAgnost(),  // 1. Pass observability config
});

// 2. capturing traces
const result = await mastra.generate('Hello world', {
  tracingOptions: {
    metadata: {
      'mastra.conversation.id': 'session-123',
      'mastra.user.id': 'user-456',
    }
  }
});
```

Mastra has native OTel support via `@mastra/otel-bridge`. `setupAgnost()` returns a configured `Observability` instance for the Mastra constructor.

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `AGNOST_ENDPOINT` | OTLP endpoint URL | `http://localhost:4318/v1/traces` |

