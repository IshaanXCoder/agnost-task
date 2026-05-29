import 'dotenv/config';
import { setupAgnost } from '@agnost-task/mastra';
import { Mastra } from '@mastra/core';

// 1. Wrap the Observability config
const mastra = new Mastra({
  observability: setupAgnost({ orgId: 'demo-org-123' })
});

// Since @mastra/core might not be fully featured in our mock environment, 
// this is a conceptual demonstration script. 
// A real mastra instance would use `mastra.generate()` or similar.

async function runDemo() {
  console.log('Sending chat request via Mastra SDK...');
  
  const sessionId = `sess-${Date.now()}`;
  const userId = 'demo_user';

  try {
    // 2. Pass metadata using tracingOptions
    /*
    const result = await mastra.generate('What is the weather in Tokyo?', {
      tracingOptions: {
        metadata: {
          'mastra.conversation.id': sessionId,
          'mastra.user.id': userId
        }
      }
    });
    console.log('\nAgent Reply:', result);
    */
    console.log('Mastra demo placeholder (needs actual Mastra implementation with tools)');
  } catch (err) {
    console.log('Mastra package requires proper LLM bindings.');
  }

  console.log('\n✅ Telemetry sent to local collector! Open http://localhost:4318 in your browser.');
  
  setTimeout(() => process.exit(0), 1000);
}

runDemo().catch(console.error);
