import { NodeSDK } from '@opentelemetry/sdk-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';

interface AgnostConfig {
  orgId?: string;
  endpoint?: string;
  serviceName?: string;
}

export function setupAgnost(config: AgnostConfig = {}) {
  const orgId = config.orgId || process.env.AGNOST_ORG_ID;
  if (!orgId) {
    console.warn('setupAgnost: AGNOST_ORG_ID is missing. Traces may be rejected by production endpoints.');
  }

  // Default to localhost for development, or the real endpoint if provided
  const endpoint = config.endpoint || process.env.AGNOST_ENDPOINT || 'http://localhost:4318/v1/traces';

  const exporter = new OTLPTraceExporter({
    url: endpoint,
    headers: orgId ? { 'X-Agnost-Org-ID': orgId } : {},
  });

  const sdk = new NodeSDK({
    serviceName: config.serviceName || 'agnost-vercel-ai-agent',
    traceExporter: exporter,
  });

  sdk.start();

  console.log(`[Agnost] Vercel AI SDK Integration Active. Sending traces to ${endpoint}`);
  return sdk;
}

/**
 * Helper configuration object to use in your ai SDK calls.
 * 
 * Example usage:
 * 
 * import { setupAgnost, withAgnost } from '@agnost-task/vercel-ai';
 * setupAgnost(); // call once at app startup
 * 
 * const result = await streamText({
 *   model: openai('gpt-4o'),
 *   messages,
 *   experimental_telemetry: withAgnost('session-123', 'user-456')
 * });
 */
export function withAgnost(sessionId: string, userId: string = 'anonymous') {
  return {
    isEnabled: true,
    functionId: 'vercel-ai-agent',
    metadata: {
      sessionId,
      userId
    }
  };
}
