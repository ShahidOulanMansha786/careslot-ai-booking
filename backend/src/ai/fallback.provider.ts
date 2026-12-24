import { LlmError, type LlmMessage, type LlmProvider, type LlmResult } from './llm-provider';

// Tries each provider in order. Moves on when a provider is unavailable
// (billing, auth, outage, timeout), so one bad account does not take the chat down.
export class FallbackProvider implements LlmProvider {
  constructor(private readonly providers: LlmProvider[]) {}

  get name() {
    return this.providers.map((p) => p.name).join('>');
  }

  get model() {
    return this.providers[0]!.model;
  }

  async completeJson(messages: LlmMessage[]): Promise<LlmResult> {
    let lastError: unknown;
    for (const provider of this.providers) {
      try {
        return {
          ...(await provider.completeJson(messages)),
          servedBy: `${provider.name}:${provider.model}`,
        };
      } catch (err) {
        lastError = err;
        if (!(err instanceof LlmError) || err.kind === 'empty') throw err;
      }
    }
    throw lastError;
  }
}
