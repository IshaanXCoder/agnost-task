import 'dotenv/config';
import { setupAgnost, withAgnost } from '@agnost-task/vercel-ai';
import { streamText } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import readline from 'readline';

const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const sdk = setupAgnost({
  orgId: 'demo-org-123',
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

async function chat(prompt: string, sessionId: string) {
  const model = google('gemini-2.5-flash');
  const result = await streamText({
    model,
    prompt,
    experimental_telemetry: withAgnost(sessionId, 'demo_user'),
  });

  process.stdout.write('\nAssistant: ');
  let fullResponse = '';
  for await (const textPart of result.textStream) {
    process.stdout.write(textPart);
    fullResponse += textPart;
  }
  process.stdout.write('\n\n');
  return fullResponse;
}

async function main() {
  const sessionId = `sess-${Date.now()}`;
  console.log('Agnost AI Interactive Chat (Ctrl+C to exit)\n');
  console.log('Sending traces to local collector...\n');

  try {
    while (true) {
      const input = await ask('You: ');
      if (!input.trim()) continue;
      await chat(input, sessionId);
    }
  } catch (error: any) {
    if (error.code === 'SIGINT') {
      console.log('\n\nExiting...');
    } else {
      console.error('\n⚠️  Error:', error?.message || error);
      console.log('\n👉 Make sure GEMINI_API_KEY is set and the collector is running (npm run dev:collector)');
    }
  } finally {
    rl.close();
    try {
      await sdk.shutdown();
    } catch (err) {
      console.error('Error shutting down telemetry SDK:', err);
    }
    setTimeout(() => process.exit(0), 100);
  }
}

process.on('SIGINT', () => {
  rl.close();
  sdk.shutdown().then(() => process.exit(0));
});

main().catch(console.error);
