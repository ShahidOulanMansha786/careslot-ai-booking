import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const pingDb = vi.fn();
vi.mock('../src/db/pool', () => ({ pingDb: () => pingDb() }));

const { createApp } = await import('../src/app');

describe('health', () => {
  it('returns ok when the database is up', async () => {
    pingDb.mockResolvedValue(true);
    const res = await request(createApp()).get('/api/v1/healthz');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', db: 'up' });
  });

  it('returns 503 when the database is down', async () => {
    pingDb.mockResolvedValue(false);
    const res = await request(createApp()).get('/api/v1/healthz');
    expect(res.status).toBe(503);
    expect(res.body.db).toBe('down');
  });

  it('returns 404 in the standard error shape for unknown routes', async () => {
    const res = await request(createApp()).get('/api/v1/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
