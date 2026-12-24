import { LlmError, type LlmMessage, type LlmProvider, type LlmResult } from './llm-provider';

interface Options {
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  timeoutMs: number;
  maxRetries?: number;
}

interface CompletionResponse {
  choices?: { message?: { content?: string | null } }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Mistral and Groq both speak the OpenAI chat-completions format, so one client serves both.
export class OpenAiCompatibleProvider implements LlmProvider {
  readonly name: string;
  readonly model: string;

  constructor(private readonly options: Options) {
    this.name = options.name;
    this.model = options.model;
  }

  async completeJson(messages: LlmMessage[]): Promise<LlmResult> {
    const maxRetries = this.options.maxRetries ?? 1;
    let jsonMode = true;
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.request(messages, jsonMode);
      } catch (err) {
        // Some models break strict JSON mode now and then. Ask once more without it;
        // the extractor still validates whatever comes back.
        if (jsonMode && err instanceof LlmError && err.message.includes('json_validate_failed')) {
          jsonMode = false;
          continue;
        }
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

  private async request(messages: LlmMessage[], jsonMode: boolean): Promise<LlmResult> {
    let res: Response;
    try {
      res = await fetch(`${this.options.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.options.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages,
          temperature: 0,
          max_tokens: 400,
          ...(jsonMode && { response_format: { type: 'json_object' } }),
        }),
        signal: AbortSignal.timeout(this.options.timeoutMs),
      });
    } catch (err) {
      if (err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError')) {
        throw new LlmError('timeout', `${this.name} did not answer in time`);
      }
      throw new LlmError('network', `${this.name} could not be reached`);
    }

    if (!res.ok) {
      const kind =
        res.status === 429
          ? 'rate_limited'
          : res.status === 402
            ? 'billing'
            : res.status === 401 || res.status === 403
              ? 'auth'
              : 'http';
      // Keep only the provider's error code for logs, never the full body
      const detail = await res
        .json()
        .then((b: { error?: { code?: string; type?: string } }) => b.error?.code ?? b.error?.type)
        .catch(() => undefined);
      throw new LlmError(
        kind,
        `${this.name} returned HTTP ${res.status}${detail ? ` (${detail})` : ''}`,
        res.status,
      );
    }

    const body = (await res.json().catch(() => ({}))) as CompletionResponse;
    const content = body.choices?.[0]?.message?.content?.trim();
    if (!content) throw new LlmError('empty', `${this.name} returned an empty answer`);
    return {
      content,
      promptTokens: body.usage?.prompt_tokens,
      completionTokens: body.usage?.completion_tokens,
      servedBy: `${this.name}:${this.model}`,
    };
  }
}
