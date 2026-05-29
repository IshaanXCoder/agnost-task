import { NodeSDK } from '@opentelemetry/sdk-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { OpenAIInstrumentation } from '@arizeai/openinference-instrumentation-openai';
import { context } from '@opentelemetry/api';
import { setSession, setUser } from '@arizeai/openinference-core';

interface AgnostConfig {
  orgId?: string;
  endpoint?: string;
  serviceName?: string;
}

/**
 * Initializes OpenTelemetry NodeSDK tailored for OpenAI tracking via OpenInference.
 * Configures the exporter to send traces to Agnost.
 */
export function setupAgnost(config: AgnostConfig = {}) {
  const orgId = config.orgId || process.env.AGNOST_ORG_ID;
  if (!orgId) {
    console.warn('setupAgnost: AGNOST_ORG_ID is missing. Traces may be rejected by production endpoints.');
  }

  const endpoint = config.endpoint || process.env.AGNOST_ENDPOINT || 'http://localhost:4318/v1/traces';

  const exporter = new OTLPTraceExporter({
    url: endpoint,
    headers: orgId ? { 'X-Agnost-Org-ID': orgId } : {},
  });

  const sdk = new NodeSDK({
    serviceName: config.serviceName || 'agnost-openai-agent',
    traceExporter: exporter,
    instrumentations: [new OpenAIInstrumentation()]
  });

  sdk.start();

  console.log(`[Agnost] OpenAI Integration Active. Sending traces to ${endpoint}`);
  return sdk;
}

/**
 * Wraps an OpenAI completion call with the correct session and user context.
 * 
 * Example usage:
 * 
 * await withAgnostContext({ sessionId: 'session-123', userId: 'user-456' }, async () => {
 *   return openai.chat.completions.create(...);
 * });
 */
export async function withAgnostContext<T>(
  metadata: { sessionId: string; userId?: string },
  fn: () => Promise<T>
): Promise<T> {
  const activeContext = context.active();
  let nextContext = setSession(activeContext, { sessionId: metadata.sessionId });
  
  if (metadata.userId) {
    nextContext = setUser(nextContext, { userId: metadata.userId });
  }

  return context.with(nextContext, fn);
}
