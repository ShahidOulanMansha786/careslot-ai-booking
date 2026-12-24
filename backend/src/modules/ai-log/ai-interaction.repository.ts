import { pool } from '../../db/pool';

export type AiInteractionStatus = 'ok' | 'error' | 'invalid_output' | 'low_confidence';

export async function insertAiInteraction(input: {
  businessId: string;
  sessionId: string;
  provider: string;
  model: string;
  status: AiInteractionStatus;
  latencyMs: number;
  promptTokens?: number;
  completionTokens?: number;
  request?: unknown;
  response?: unknown;
  error?: string;
}): Promise<void> {
  await pool.query(
    `INSERT INTO ai_interactions
       (business_id, session_id, provider, model, status, latency_ms,
        prompt_tokens, completion_tokens, request, response, error)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [
      input.businessId,
      input.sessionId,
      input.provider,
      input.model,
      input.status,
      input.latencyMs,
      input.promptTokens ?? null,
      input.completionTokens ?? null,
      input.request ?? null,
      input.response ?? null,
      input.error ?? null,
    ],
  );
}
