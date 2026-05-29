# @agnost-task/mastra

Agnost integration for Mastra SDK. This package uses Mastra's built-in observability capabilities to capture conversation and agent step data, streaming it to Agnost via OpenTelemetry.

## Quickstart

**Step 1:** Install the package

```bash
npm install @agnost-task/mastra
```

**Step 2:** Add to your agent's setup.

```ts
import { setupAgnost } from "@agnost-task/mastra";
import { Mastra } from "@mastra/core";

// Step 3: Wrap Mastra's Observability with setupAgnost
const mastra = new Mastra({
  observability: setupAgnost({
    orgId: process.env.AGNOST_ORG_ID,
    // By default, it sends data to http://localhost:4318/v1/traces in development.
    // Set AGNOST_ENDPOINT environment variable for production (https://otel.agnost.ai/v1/traces)
  })
});
```

**Step 4:** Pass session metadata during execution.

```ts
async function runAgent(sessionId: string, userId: string) {
  const result = await mastra.generate('What is the weather?', {
    tracingOptions: {
      metadata: {
        'mastra.conversation.id': sessionId,
        'mastra.user.id': userId
      }
    }
  });
}
```

That's it! Your Mastra agent is now streaming telemetry to Agnost with zero blocking overhead.
