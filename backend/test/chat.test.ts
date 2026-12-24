import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { io as connect, type Socket } from 'socket.io-client';
import { AUTH_COOKIE, CHAT_NAMESPACE, type ChatMessage } from '@careslot/shared';

const SESSION_ID = '00000000-0000-4000-8000-0000000000d1';
const session = {
  id: SESSION_ID,
  title: null,
  status: 'active',
  bookingDraft: {},
  lastMessageAt: '2026-12-24T10:00:00.000Z',
  createdAt: '2026-12-24T10:00:00.000Z',
};

let counter = 0;
const repo = {
  createSession: vi.fn(async () => session),
  findSession: vi.fn(),
  findLatestActiveSession: vi.fn(),
  listSessions: vi.fn(async () => [session]),
  closeActiveSessions: vi.fn(),
  insertMessage: vi.fn(
    async (
      sessionId: string,
      role: string,
      content: string,
      metadata = {},
    ): Promise<ChatMessage> => ({
      id: `m${++counter}`,
      sessionId,
      role: role as ChatMessage['role'],
      content,
      metadata,
      createdAt: new Date().toISOString(),
    }),
  ),
  recentMessages: vi.fn(async () => []),
  updateDraft: vi.fn(),
};
vi.mock('../src/modules/chat/chat.repository', () => repo);
vi.mock('../src/db/pool', () => ({ pingDb: vi.fn(), pool: {} }));

const { createApp } = await import('../src/app');
const { signSession } = await import('../src/lib/session');
const { attachSocketServer } = await import('../src/socket/socket-server');
const { registerChatNamespace } = await import('../src/modules/chat/chat-events');

const token = await signSession({ userId: 'u1', businessId: 'b1', role: 'patient' });
const cookie = `${AUTH_COOKIE}=${token}`;
const app = createApp();

beforeEach(() => {
  vi.clearAllMocks();
  repo.findSession.mockImplementation(async (owner: { userId: string }, id: string) =>
    owner.userId === 'u1' && id === SESSION_ID ? session : null,
  );
});

describe('chat REST API', () => {
  it('starts a session with a welcome message when the user has none', async () => {
    repo.findLatestActiveSession.mockResolvedValue(null);
    const res = await request(app).get('/api/v1/chat/session').set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.session.id).toBe(SESSION_ID);
    expect(res.body.messages).toHaveLength(1);
    expect(res.body.messages[0].role).toBe('assistant');
  });

  it('saves the message and returns the assistant reply', async () => {
    const res = await request(app)
      .post(`/api/v1/chat/sessions/${SESSION_ID}/messages`)
      .set('Cookie', cookie)
      .send({ text: '  I need a checkup  ', clientId: 'c-1' });

    expect(res.status).toBe(201);
    expect(res.body.message).toMatchObject({ role: 'user', content: 'I need a checkup' });
    expect(res.body.message.metadata.clientId).toBe('c-1');
    expect(res.body.replies[0].role).toBe('assistant');
  });

  it('returns 404 for a chat that is not yours', async () => {
    const res = await request(app)
      .get('/api/v1/chat/sessions/00000000-0000-4000-8000-0000000000ff/messages')
      .set('Cookie', cookie);
    expect(res.status).toBe(404);
  });

  it('rejects messages in a closed chat', async () => {
    repo.findSession.mockResolvedValue({ ...session, status: 'closed' });
    const res = await request(app)
      .post(`/api/v1/chat/sessions/${SESSION_ID}/messages`)
      .set('Cookie', cookie)
      .send({ text: 'hello' });
    expect(res.status).toBe(409);
  });

  it('rejects an empty message', async () => {
    const res = await request(app)
      .post(`/api/v1/chat/sessions/${SESSION_ID}/messages`)
      .set('Cookie', cookie)
      .send({ text: '   ' });
    expect(res.status).toBe(400);
  });
});

describe('chat over Socket.IO', () => {
  let server: Server;
  let url: string;
  const sockets: Socket[] = [];

  beforeAll(async () => {
    server = createServer();
    attachSocketServer(server);
    await new Promise<void>((resolve) => server.listen(0, resolve));
    url = `http://localhost:${(server.address() as AddressInfo).port}${CHAT_NAMESPACE}`;
  });

  afterAll(async () => {
    sockets.forEach((s) => s.disconnect());
    registerChatNamespace(null);
    await new Promise((resolve) => server.close(resolve));
  });

  const open = (withCookie = true) => {
    const socket = connect(url, {
      transports: ['websocket'],
      extraHeaders: withCookie ? { cookie } : {},
      reconnection: false,
    });
    sockets.push(socket);
    return socket;
  };

  it('refuses a connection without a session cookie', async () => {
    const socket = open(false);
    const error = await new Promise<Error>((resolve) => socket.on('connect_error', resolve));
    expect(error.message).toBe('UNAUTHORIZED');
  });

  it('does not let a user join someone else’s chat', async () => {
    const socket = open();
    const res = await socket.emitWithAck('session:join', {
      sessionId: '00000000-0000-4000-8000-0000000000ff',
    });
    expect(res).toMatchObject({ ok: false, error: { code: 'NOT_FOUND' } });
  });

  it('acks the saved message, then pushes typing and the reply', async () => {
    const socket = open();
    expect(await socket.emitWithAck('session:join', { sessionId: SESSION_ID })).toEqual({
      ok: true,
      data: null,
    });

    const events: string[] = [];
    const reply = new Promise<ChatMessage>((resolve) => {
      socket.on('assistant:typing', ({ typing }) => events.push(`typing:${typing}`));
      socket.on('message:new', (m: ChatMessage) => {
        events.push(`message:${m.role}`);
        if (m.role === 'assistant') resolve(m);
      });
    });

    const ack = await socket.emitWithAck('message:send', {
      sessionId: SESSION_ID,
      text: 'Book a checkup tomorrow',
      clientId: 'c-9',
    });
    expect(ack.ok).toBe(true);
    expect(ack.data).toMatchObject({ role: 'user', content: 'Book a checkup tomorrow' });

    await reply;
    await vi.waitFor(() => expect(events).toContain('typing:false'));
    expect(events).toEqual(['message:user', 'typing:true', 'message:assistant', 'typing:false']);
  });

  it('returns a validation error in the ack', async () => {
    const socket = open();
    const res = await socket.emitWithAck('message:send', { sessionId: SESSION_ID, text: '' });
    expect(res).toMatchObject({ ok: false, error: { code: 'VALIDATION_FAILED' } });
  });
});

describe('reply order', () => {
  it('answers two quick messages one after another, in order', async () => {
    const { setAssistant, sendMessageAndWait } = await import('../src/modules/chat/chat.service');
    const running: string[] = [];
    let active = 0;
    let maxActive = 0;
    setAssistant(async ({ history }) => {
      active++;
      maxActive = Math.max(maxActive, active);
      await new Promise((r) => setTimeout(r, 30));
      running.push(history.length ? 'x' : 'y');
      active--;
      return { content: 'ok' };
    });
    const claims = { userId: 'u1', businessId: 'b1', role: 'patient' as const };
    await Promise.all([
      sendMessageAndWait(claims, SESSION_ID, { text: 'one' }),
      sendMessageAndWait(claims, SESSION_ID, { text: 'two' }),
    ]);
    expect(maxActive).toBe(1);
    expect(running).toHaveLength(2);
  });
});
