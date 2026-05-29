# @agnost-task/vercel-ai

Agnost integration for Vercel AI SDK. This package automatically captures conversation data (user messages, model replies, token usage, latency) and sends it to the Agnost analytics layer using OpenTelemetry.

## Quickstart

**Step 1:** Install the package

```bash
npm install @agnost-task/vercel-ai
```

**Step 2:** Add to your application startup (e.g., `instrumentation.ts` in Next.js, or before your server starts)

```ts
import { setupAgnost } from "@agnost-task/vercel-ai";

setupAgnost({ 
  orgId: process.env.AGNOST_ORG_ID,
  // By default, it sends data to http://localhost:4318/v1/traces in development.
  // Set AGNOST_ENDPOINT environment variable for production (https://otel.agnost.ai/v1/traces)
});
```

**Step 3:** Pass session metadata in your `streamText` or `generateText` calls using the `withAgnost` helper.

```ts
import { withAgnost } from "@agnost-task/vercel-ai";
import { streamText } from 'ai';
import { openai } from '@ai-sdk/openai';

export async function POST(req: Request) {
  const { messages, sessionId, userId } = await req.json();

  const result = await streamText({
    model: openai('gpt-4o'),
    messages,
    // This correctly threads the session ID to Agnost
    experimental_telemetry: withAgnost(sessionId, userId)
  });

  return result.toDataStreamResponse();
}
```

That's it! Your agent is now streaming telemetry to Agnost with zero blocking overhead.
