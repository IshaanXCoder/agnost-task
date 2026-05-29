import { getUnclassifiedEvents, updateEventClassification } from './db.js';

function mockClassify(message: string): { intent: string, sentiment: string, confidence: number } {
  const lower = message.toLowerCase();
  
  let intent = 'general_inquiry';
  let sentiment = 'neutral';
  let confidence = 0.5;

  if (lower.includes('refund') || lower.includes('money back')) {
    intent = 'refund_request';
    sentiment = 'frustrated';
    confidence = 0.9;
  } else if (lower.includes('feature') || lower.includes('add') || lower.includes('can it')) {
    intent = 'feature_request';
    sentiment = 'neutral';
    confidence = 0.8;
  } else if (lower.includes('error') || lower.includes('broken') || lower.includes('not working')) {
    intent = 'bug_report';
    sentiment = 'frustrated';
    confidence = 0.85;
  } else if (lower.includes('love') || lower.includes('amazing') || lower.includes('great')) {
    intent = 'positive_feedback';
    sentiment = 'happy';
    confidence = 0.95;
  }

  return { intent, sentiment, confidence };
}

export async function processClassifications() {
  const unclassified = getUnclassifiedEvents();
  if (unclassified.length === 0) return;

  console.log(`Processing ${unclassified.length} unclassified events...`);

  for (const event of unclassified) {
    try {
      // In a real implementation, we would call an LLM API here.
      // E.g., fetch('https://api.openai.com/...', { method: 'POST', body: ... })
      // For this demo, we use the deterministic mock classifier to ensure it works without API keys.
      const classification = mockClassify(event.user_message);
      
      updateEventClassification(event.event_id, classification);
    } catch (err) {
      console.error(`Failed to classify event ${event.event_id}:`, err);
    }
  }
}

// Run the classification background job periodically
export function startClassifierJob(intervalMs: number = 5000) {
  setInterval(() => {
    processClassifications().catch(err => {
      console.error('Error in classification job:', err);
    });
  }, intervalMs);
}
