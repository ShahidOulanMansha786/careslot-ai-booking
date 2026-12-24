export interface LlmMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface JsonSchema {
  name: string;
  schema: Record<string, unknown>;
}

export interface LlmResult {
  content: string;
  promptTokens?: number;
  completionTokens?: number;
}

export interface LlmProvider {
  readonly name: string;
  readonly model: string;
  completeJson(messages: LlmMessage[], schema: JsonSchema): Promise<LlmResult>;
}

export type LlmErrorKind = 'timeout' | 'rate_limited' | 'auth' | 'http' | 'network' | 'empty';

export class LlmError extends Error {
  constructor(
    public readonly kind: LlmErrorKind,
    message: string,
    public readonly status?: number,
  ) {
    super(message);
  }
}
