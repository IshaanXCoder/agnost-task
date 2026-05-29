import 'dotenv/config';
import { setupAgnost, withAgnostContext } from '@agnost-task/openai';
import OpenAI from 'openai';

// 1. Initialize integration before instantiating the OpenAI client
setupAgnost({ orgId: 'demo-org-123' });

const openai = new OpenAI();

async function runDemo() {
  console.log('Sending chat request via OpenAI SDK...');
  
  const sessionId = `sess-${Date.now()}`;
  const userId = 'demo_user';
  const userInput = 'What is the capital of France?';

  // 2. Wrap your OpenAI call in the context method to propagate session IDs
  const response = await withAgnostContext({ sessionId, userId }, async () => {
    return openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: userInput }],
    });
  });

  console.log('\nAgent Reply:', response.choices[0].message.content);
  console.log('\n✅ Telemetry sent to local collector! Open http://localhost:4318 in your browser.');
  
  setTimeout(() => process.exit(0), 1000);
}

runDemo().catch(console.error);
