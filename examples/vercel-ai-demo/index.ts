import 'dotenv/config';
import { setupAgnost, withAgnost } from '@agnost-task/vercel-ai';
import { generateText } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';

const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// 1. Initialize the integration
const sdk = setupAgnost({
  orgId: 'demo-org-123', // Doesn't matter for local testing
});

async function runDemo() {
  console.log('Sending chat request via Vercel AI SDK...');

  const sessionId = `sess-${Date.now()}`;

  try {
    // 2. Wrap your call with telemetry context
    const { text } = await generateText({
      model: google('gemini-2.5-flash') as any,
      prompt: 'Give me a brief one sentence quote about software engineering.',
      experimental_telemetry: withAgnost(sessionId, 'demo_user'),
    });

    console.log('\nAgent Reply:', text);
    console.log('\n✅ Telemetry sent to local collector! Open http://localhost:4318 in your browser.');
  } catch (error: any) {
    console.error('\n⚠️  [Google API Error]: Failed to call Google Gemini API.');
    console.warn('\n👉 Please verify that GEMINI_API_KEY in "examples/vercel-ai-demo/.env" is valid and has active access.');
    console.warn('Get your free API Key here: https://aistudio.google.com/\n');
    console.error('Original Error Details:', error?.message || error);
  }

  // Gracefully shutdown OTel SDK to flush all spans before exit
  try {
    await sdk.shutdown();
  } catch (err) {
    console.error('Error shutting down telemetry SDK:', err);
  }

  // Wait a moment for OTel to flush batch
  setTimeout(() => process.exit(0), 100);
}

runDemo().catch(console.error);
