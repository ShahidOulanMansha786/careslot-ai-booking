export interface LlmMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LlmResult {
  content: string;
  promptTokens?: number;
  completionTokens?: number;
  servedBy?: string;
}

export interface LlmProvider {
  readonly name: string;
  readonly model: string;
  completeJson(messages: LlmMessage[]): Promise<LlmResult>;
}

export type LlmErrorKind =
  'timeout' | 'rate_limited' | 'auth' | 'billing' | 'http' | 'network' | 'empty';

export class LlmError extends Error {
  constructor(
    public readonly kind: LlmErrorKind,
    message: string,
    public readonly status?: number,
  ) {
    super(message);
  }
}
