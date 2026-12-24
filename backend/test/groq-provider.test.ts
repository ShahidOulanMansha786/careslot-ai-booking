import { afterEach, describe, expect, it, vi } from 'vitest';
import { GroqProvider } from '../src/ai/groq.provider';
import { EXTRACTION_SCHEMA } from '../src/ai/booking-extractor';

const provider = new GroqProvider({
  apiKey: 'test-key',
  model: 'openai/gpt-oss-120b',
  timeoutMs: 1000,
});
const messages = [{ role: 'user' as const, content: 'checkup tomorrow' }];

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const ok = (content: string) =>
  reply(200, {
    choices: [{ message: { content } }],
    usage: { prompt_tokens: 50, completion_tokens: 20 },
  });

afterEach(() => vi.unstubAllGlobals());

describe('GroqProvider', () => {
  it('asks for strict Structured Outputs with our schema', async () => {
    const fetchMock = vi.fn(async () => ok('{"intent":"book"}'));
    vi.stubGlobal('fetch', fetchMock);

    const result = await provider.completeJson(messages, EXTRACTION_SCHEMA);

    const [url, init] = fetchMock.mock.calls[0]! as unknown as [string, RequestInit];
    const body = JSON.parse(init.body as string);
    expect(url).toBe('https://api.groq.com/openai/v1/chat/completions');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer test-key');
    expect(body).toMatchObject({
      model: 'openai/gpt-oss-120b',
      temperature: 0,
      response_format: {
        type: 'json_schema',
        json_schema: { name: 'booking_extraction', strict: true, schema: EXTRACTION_SCHEMA.schema },
      },
    });
    expect(result).toEqual({
      content: '{"intent":"book"}',
      promptTokens: 50,
      completionTokens: 20,
    });
  });

  it('retries once when rate limited', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(reply(429, { error: { code: 'rate_limit_exceeded' } }))
      .mockResolvedValueOnce(ok('{}'));
    vi.stubGlobal('fetch', fetchMock);

    await provider.completeJson(messages, EXTRACTION_SCHEMA);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does not retry a bad key and keeps only the error code', async () => {
    const fetchMock = vi.fn(async () =>
      reply(401, { error: { code: 'invalid_api_key', message: 'secret details' } }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const err = await provider.completeJson(messages, EXTRACTION_SCHEMA).catch((e) => e);
    expect(err).toMatchObject({
      kind: 'auth',
      message: 'Groq returned HTTP 401 (invalid_api_key)',
    });
    expect(err.message).not.toContain('secret');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('reports an empty answer', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => reply(200, { choices: [] })),
    );
    await expect(provider.completeJson(messages, EXTRACTION_SCHEMA)).rejects.toMatchObject({
      kind: 'empty',
    });
  });

  it('reports a network failure after one retry', async () => {
    const fetchMock = vi.fn(async () => {
      throw new TypeError('fetch failed');
    });
    vi.stubGlobal('fetch', fetchMock);
    await expect(provider.completeJson(messages, EXTRACTION_SCHEMA)).rejects.toMatchObject({
      kind: 'network',
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
