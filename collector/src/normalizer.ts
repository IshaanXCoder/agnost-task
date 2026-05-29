export type Framework = 'vercel-ai' | 'openai' | 'mastra' | 'unknown';

export interface NormalizedEvent {
  event_id: string; // span_id
  session_id: string;
  user_id: string;
  parent_event_id: string | null;
  framework: Framework;
  model: string;
  user_message: string;
  assistant_reply: string;
  prompt_tokens: number;
  completion_tokens: number;
  latency_ms: number;
  timestamp: number; // Unix epoch ms
  status: 'success' | 'error';
}

function unwrapValue(v: any): string | number | boolean {
  if (!v) return "";
  return v.stringValue ?? v.intValue ?? v.doubleValue ?? v.boolValue ?? "";
}

function parseUserMessage(raw: string): string {
  if (!raw || (typeof raw === 'string' && !raw.startsWith('[') && !raw.startsWith('{'))) {
    return raw || '';
  }
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      // Case 1: Messages array with role field - [{role:"user", content:[...]}]
      const lastUser = parsed.slice().reverse().find((m: any) => m.role === 'user');
      if (lastUser) {
        return typeof lastUser.content === 'string' ? lastUser.content : JSON.stringify(lastUser.content);
      }
      // Case 2: Content parts array - [{type:"text", text:"hey"}]
      const textParts = parsed.filter((p: any) => p.type === 'text' && p.text);
      if (textParts.length > 0) {
        return textParts.map((p: any) => p.text).join(' ');
      }
    }
  } catch (e) {
    // Ignored
  }
  return raw;
}

export function detectFramework(span: any, attrs: Record<string, any>): Framework {
  if (span.name && span.name.startsWith('ai.')) return 'vercel-ai';
  if (attrs['llm.model_name'] !== undefined || (span.name && span.name.startsWith('openai.'))) return 'openai';
  if (span.name && span.name.startsWith('mastra.')) return 'mastra';
  if (attrs['gen_ai.system'] !== undefined || attrs['gen_ai.request.model'] !== undefined) return 'mastra';
  return 'unknown';
}

export function normalizeSpan(span: any): NormalizedEvent | null {
  // For Vercel AI, only capture the outer high-level operations (like ai.generateText)
  // and discard the inner provider-call sub-spans (like ai.generateText.doGenerate) to prevent duplicates.
  if (span.name && span.name.startsWith('ai.') && span.name.includes('.do')) {
    return null;
  }

  if (!span.attributes || !Array.isArray(span.attributes)) return null;

  const attrs = span.attributes.reduce((acc: any, attr: any) => {
    acc[attr.key] = unwrapValue(attr.value);
    return acc;
  }, {});

  const framework = detectFramework(span, attrs);

  let user_message = '';
  let assistant_reply = '';

  if (framework === 'vercel-ai') {
    user_message = parseUserMessage(attrs['ai.prompt.messages'] || '');
    assistant_reply = attrs['ai.response.text'] || '';
  } else if (framework === 'openai') {
    user_message = parseUserMessage(attrs['input.value'] || '');
    assistant_reply = attrs['output.value'] || '';
  } else if (framework === 'mastra') {
    user_message = parseUserMessage(attrs['gen_ai.prompt'] || '');
    assistant_reply = attrs['gen_ai.completion'] || '';
  }

  const start = parseInt(span.startTimeUnixNano || "0", 10);
  const end = parseInt(span.endTimeUnixNano || "0", 10);
  const latency_ms = start && end ? Math.floor((end - start) / 1000000) : 0;
  const timestamp = start ? Math.floor(start / 1000000) : Date.now();

  const session_id = attrs['session.id'] || attrs['ai.telemetry.metadata.sessionId'] || attrs['mastra.conversation.id'] || attrs['mastra.session.id'] || 'default-session';
  const user_id = attrs['user.id'] || attrs['ai.telemetry.metadata.userId'] || attrs['mastra.user.id'] || 'anonymous';
  const model = attrs['ai.model.id'] || attrs['llm.model_name'] || attrs['gen_ai.request.model'] || 'unknown';

  const prompt_tokens = attrs['ai.usage.promptTokens'] || attrs['llm.token_count.prompt'] || attrs['gen_ai.usage.input_tokens'] || 0;
  const completion_tokens = attrs['ai.usage.completionTokens'] || attrs['llm.token_count.completion'] || attrs['gen_ai.usage.output_tokens'] || 0;

  // Check for OpenTelemetry error status or captured exception events
  let error_message = '';
  if (span.status && (span.status.code === 2 || span.status.code === 'ERROR' || span.status.code === 'STATUS_CODE_ERROR')) {
    error_message = span.status.message || '';
  }

  if (span.events && Array.isArray(span.events)) {
    const exceptionEvent = span.events.find((e: any) => e.name === 'exception');
    if (exceptionEvent && exceptionEvent.attributes) {
      const attrsList = Array.isArray(exceptionEvent.attributes) ? exceptionEvent.attributes : [];
      const msgAttr = attrsList.find((a: any) => a.key === 'exception.message');
      if (msgAttr) {
        error_message = String(unwrapValue(msgAttr.value));
      }
    }
  }

  if (error_message) {
    assistant_reply = `⚠️ Error: ${error_message}`;
  }

  return {
    event_id: span.spanId,
    session_id,
    user_id,
    parent_event_id: span.parentSpanId || null,
    framework,
    model,
    user_message,
    assistant_reply,
    prompt_tokens: Number(prompt_tokens),
    completion_tokens: Number(completion_tokens),
    latency_ms,
    timestamp,
    status: error_message ? 'error' : 'success'
  };
}

export function processOtlpPayload(payload: any): NormalizedEvent[] {
  const events: NormalizedEvent[] = [];
  if (!payload || !payload.resourceSpans) return events;

  // First pass: collect data from inner .do spans so we can propagate to outer spans
  const innerSpanData: Record<string, { user_message: string; assistant_reply: string; model: string }> = {};
  for (const rs of payload.resourceSpans) {
    if (!rs.scopeSpans) continue;
    for (const ss of rs.scopeSpans) {
      if (!ss.spans) continue;
      for (const span of ss.spans) {
        if (span.name && span.name.startsWith('ai.') && span.name.includes('.do') && span.attributes && Array.isArray(span.attributes)) {
          const attrs = span.attributes.reduce((acc: any, attr: any) => {
            acc[attr.key] = unwrapValue(attr.value);
            return acc;
          }, {});
          // Key by parentSpanId so outer spans can look up their children
          if (span.parentSpanId) {
            innerSpanData[span.parentSpanId] = {
              user_message: attrs['ai.prompt.messages'] || '',
              assistant_reply: attrs['ai.response.text'] || '',
              model: attrs['ai.model.id'] || ''
            };
          }
        }
      }
    }
  }

  // Second pass: normalize outer spans, filling in missing user_message from inner spans
  for (const rs of payload.resourceSpans) {
    if (!rs.scopeSpans) continue;
    for (const ss of rs.scopeSpans) {
      if (!ss.spans) continue;
      for (const span of ss.spans) {
        const normalized = normalizeSpan(span);
        if (normalized && normalized.framework !== 'unknown' && normalized.model !== 'unknown') {
          // If user_message is empty, try to get it from the child .do span
          if (!normalized.user_message && span.spanId && innerSpanData[span.spanId]) {
            const inner = innerSpanData[span.spanId];
            if (inner.user_message) {
              normalized.user_message = parseUserMessage(inner.user_message);
            }
            if (!normalized.assistant_reply && inner.assistant_reply) {
              normalized.assistant_reply = inner.assistant_reply;
            }
          }
          events.push(normalized);
        }
      }
    }
  }

  return events;
}
