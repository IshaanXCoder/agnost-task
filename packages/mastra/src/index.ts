import { Observability } from '@mastra/observability';
import { OtelBridge } from '@mastra/otel-bridge';

interface AgnostConfig {
  orgId?: string;
  endpoint?: string;
}

/**
 * Returns a configured Mastra Observability instance pointing to Agnost.
 * 
 * Example usage:
 * 
 * import { Mastra } from "@mastra/core"
 * import { setupAgnost } from "@agnost-task/mastra"
 * 
 * const mastra = new Mastra({
 *   observability: setupAgnost({ orgId: process.env.AGNOST_ORG_ID })
 * })
 */
export function setupAgnost(config: AgnostConfig = {}): Observability {
  const orgId = config.orgId || process.env.AGNOST_ORG_ID;
  if (!orgId) {
    console.warn('setupAgnost: AGNOST_ORG_ID is missing. Traces may be rejected by production endpoints.');
  }

  const endpoint = config.endpoint || process.env.AGNOST_ENDPOINT || 'http://localhost:4318/v1/traces';

  const exporter = new OtelBridge({
    endpoint,
    headers: orgId ? { 'X-Agnost-Org-ID': orgId } : {},
  });

  console.log(`[Agnost] Mastra Integration Active. Sending traces to ${endpoint}`);

  return new Observability({
    configs: {
      default: {
        serviceName: 'agnost-mastra-agent',
        bridge: exporter
      }
    }
  });
}
