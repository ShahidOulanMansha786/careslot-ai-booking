import { env } from '../config/env';
import { FallbackProvider } from './fallback.provider';
import type { LlmProvider } from './llm-provider';
import { OpenAiCompatibleProvider } from './openai-compatible.provider';

type ProviderName = 'mistral' | 'groq';

const CONFIG: Record<ProviderName, { baseUrl: string; key?: string; model: string }> = {
  mistral: {
    baseUrl: 'https://api.mistral.ai/v1',
    key: env.MISTRAL_API_KEY,
    model: env.MISTRAL_MODEL,
  },
  groq: { baseUrl: 'https://api.groq.com/openai/v1', key: env.GROQ_API_KEY, model: env.GROQ_MODEL },
};

function build(name: ProviderName): LlmProvider | null {
  const { baseUrl, key, model } = CONFIG[name];
  if (!key) return null;
  return new OpenAiCompatibleProvider({
    name,
    baseUrl,
    apiKey: key,
    model,
    timeoutMs: env.AI_TIMEOUT_MS,
  });
}

// LLM_PROVIDER goes first. If the other provider also has a key, it is the backup.
// Returns null when no key is set, so the app still runs and chat falls back to the form.
export function createLlmProvider(): LlmProvider | null {
  const primary = env.LLM_PROVIDER;
  const backup: ProviderName = primary === 'mistral' ? 'groq' : 'mistral';
  const chain = [build(primary), build(backup)].filter((p): p is LlmProvider => p !== null);
  if (chain.length === 0) return null;
  return chain.length === 1 ? chain[0]! : new FallbackProvider(chain);
}
