import { env } from '../config/env';
import { GroqProvider } from './groq.provider';
import type { LlmProvider } from './llm-provider';

// Returns null when no key is set, so the app still runs and the chat offers the form.
export function createLlmProvider(): LlmProvider | null {
  if (!env.GROQ_API_KEY) return null;
  return new GroqProvider({
    apiKey: env.GROQ_API_KEY,
    model: env.GROQ_MODEL,
    timeoutMs: env.AI_TIMEOUT_MS,
  });
}
