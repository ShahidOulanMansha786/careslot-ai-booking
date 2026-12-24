import {
  LlmError,
  type JsonSchema,
  type LlmMessage,
  type LlmProvider,
  type LlmResult,
} from './llm-provider';

interface Options {
  apiKey: string;
  model: string;
  timeoutMs: number;
  baseUrl?: string;
  maxRetries?: number;
}

interface CompletionResponse {
  choices?: { message?: { content?: string | null } }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Groq chat completions with Structured Outputs in strict mode:
// constrained decoding makes the answer always match the JSON schema.
export class GroqProvider implements LlmProvider {
  readonly name = 'groq';
  readonly model: string;

  constructor(private readonly options: Options) {
    this.model = options.model;
  }

  async completeJson(messages: LlmMessage[], schema: JsonSchema): Promise<LlmResult> {
    const maxRetries = this.options.maxRetries ?? 1;
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.request(messages, schema);
      } catch (err) {
        const retryable =
          err instanceof LlmError &&
          (err.kind === 'rate_limited' ||
            err.kind === 'network' ||
            (err.kind === 'http' && (err.status ?? 0) >= 500));
        if (!retryable || attempt >= maxRetries) throw err;
        await sleep(600 * (attempt + 1));
      }
    }
  }

  private async request(messages: LlmMessage[], schema: JsonSchema): Promise<LlmResult> {
    let res: Response;
    try {
      res = await fetch(
        `${this.options.baseUrl ?? 'https://api.groq.com/openai/v1'}/chat/completions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.options.apiKey}`,
          },
          body: JSON.stringify({
            model: this.model,
            messages,
            temperature: 0,
            max_completion_tokens: 600,
            response_format: {
              type: 'json_schema',
              json_schema: { name: schema.name, strict: true, schema: schema.schema },
            },
          }),
          signal: AbortSignal.timeout(this.options.timeoutMs),
        },
      );
    } catch (err) {
      if (err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError')) {
        throw new LlmError('timeout', 'Groq did not answer in time');
      }
      throw new LlmError('network', 'Groq could not be reached');
    }

    if (!res.ok) {
      const kind =
        res.status === 429
          ? 'rate_limited'
          : res.status === 401 || res.status === 403
            ? 'auth'
            : 'http';
      // Keep only Groq's error code for logs, never the full body
      const code = await res
        .json()
        .then((b: { error?: { code?: string; type?: string } }) => b.error?.code ?? b.error?.type)
        .catch(() => undefined);
      throw new LlmError(
        kind,
        `Groq returned HTTP ${res.status}${code ? ` (${code})` : ''}`,
        res.status,
      );
    }

    const body = (await res.json().catch(() => ({}))) as CompletionResponse;
    const content = body.choices?.[0]?.message?.content?.trim();
    if (!content) throw new LlmError('empty', 'Groq returned an empty answer');
    return {
      content,
      promptTokens: body.usage?.prompt_tokens,
      completionTokens: body.usage?.completion_tokens,
    };
  }
}
