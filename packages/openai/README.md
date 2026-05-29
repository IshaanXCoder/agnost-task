# @agnost-task/openai

Agnost integration for OpenAI SDK. This package uses OpenInference to automatically instrument your OpenAI calls, capturing conversation data and sending it to Agnost using OpenTelemetry.

## Quickstart

**Step 1:** Install the package

```bash
npm install @agnost-task/openai
```

**Step 2:** Add to your application startup

```ts
import { setupAgnost } from "@agnost-task/openai";

setupAgnost({ 
  orgId: process.env.AGNOST_ORG_ID,
  // By default, it sends data to http://localhost:4318/v1/traces in development.
  // Set AGNOST_ENDPOINT environment variable for production (https://otel.agnost.ai/v1/traces)
});
```

**Step 3:** Use `withAgnostContext` to thread session metadata around your OpenAI calls.

```ts
import { withAgnostContext } from "@agnost-task/openai";
import OpenAI from "openai";

const openai = new OpenAI();

async function runChat(sessionId: string, userId: string, userInput: string) {
  // Wraps the call context so that OpenInference captures the session ID
  const response = await withAgnostContext({ sessionId, userId }, async () => {
    return openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: userInput }],
    });
  });

  return response.choices[0].message.content;
}
```

That's it! Your agent is now streaming telemetry to Agnost with zero blocking overhead.
