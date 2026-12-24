import type { Server as HttpServer } from 'node:http';
import { Server, type Socket } from 'socket.io';
import {
  AUTH_COOKIE,
  CHAT_NAMESPACE,
  socketJoinSchema,
  socketSendSchema,
  type Ack,
  type ClientToServerEvents,
  type ServerToClientEvents,
} from '@careslot/shared';
import { env } from '../config/env';
import { AppError } from '../lib/app-error';
import { logger } from '../lib/logger';
import { verifySession, type SessionClaims } from '../lib/session';
import { registerChatNamespace, sessionRoom, userRoom } from '../modules/chat/chat-events';
import * as chatService from '../modules/chat/chat.service';
import { TokenBucket } from './token-bucket';

interface SocketData {
  auth: SessionClaims;
  bucket: TokenBucket;
}

type ChatSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  Record<string, never>,
  SocketData
>;

function readCookie(header: string | undefined, name: string): string | undefined {
  for (const part of header?.split(';') ?? []) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return undefined;
}

function toAckError(err: unknown): Ack<never> {
  if (err instanceof AppError)
    return { ok: false, error: { code: String(err.code), message: err.message } };
  logger.error({ err }, 'socket handler failed');
  return {
    ok: false,
    error: { code: 'INTERNAL', message: 'Something went wrong. Please try again.' },
  };
}

export function attachSocketServer(httpServer: HttpServer) {
  const io = new Server<
    ClientToServerEvents,
    ServerToClientEvents,
    Record<string, never>,
    SocketData
  >(httpServer, {
    path: '/socket.io',
    cors: { origin: env.CLIENT_ORIGIN, credentials: true },
    maxHttpBufferSize: 16 * 1024,
  });
  const chat = io.of(CHAT_NAMESPACE);

  // Same httpOnly cookie as the REST API. The browser sends it with the handshake.
  chat.use(async (socket, next) => {
    const token = readCookie(socket.handshake.headers.cookie, AUTH_COOKIE);
    const claims = token ? await verifySession(token) : null;
    if (!claims) return next(new Error('UNAUTHORIZED'));
    socket.data.auth = claims;
    socket.data.bucket = new TokenBucket(8, 20_000);
    next();
  });

  chat.on('connection', (socket: ChatSocket) => {
    const claims = socket.data.auth;
    socket.join(userRoom(claims.userId));
    logger.debug({ userId: claims.userId, socketId: socket.id }, 'chat socket connected');

    socket.on('session:join', async (payload, ack) => {
      if (typeof ack !== 'function') return;
      const parsed = socketJoinSchema.safeParse(payload);
      if (!parsed.success)
        return ack({ ok: false, error: { code: 'BAD_REQUEST', message: 'Invalid chat id.' } });
      try {
        await chatService.assertSessionAccess(claims, parsed.data.sessionId);
        for (const room of socket.rooms) if (room.startsWith('session:')) socket.leave(room);
        socket.join(sessionRoom(parsed.data.sessionId));
        ack({ ok: true, data: null });
      } catch (err) {
        ack(toAckError(err));
      }
    });

    socket.on('message:send', async (payload, ack) => {
      if (typeof ack !== 'function') return;
      if (!socket.data.bucket.take()) {
        return ack({
          ok: false,
          error: {
            code: 'RATE_LIMITED',
            message: 'You are sending messages too fast. Please wait a moment.',
          },
        });
      }
      const parsed = socketSendSchema.safeParse(payload);
      if (!parsed.success) {
        const message = parsed.error.issues[0]?.message ?? 'Invalid message.';
        return ack({ ok: false, error: { code: 'VALIDATION_FAILED', message } });
      }
      try {
        const { sessionId, text, clientId } = parsed.data;
        const { message, replies } = await chatService.sendMessage(claims, sessionId, {
          text,
          clientId,
        });
        ack({ ok: true, data: message });
        await replies;
      } catch (err) {
        ack(toAckError(err));
      }
    });

    socket.on('disconnect', (reason) => {
      logger.debug({ userId: claims.userId, reason }, 'chat socket disconnected');
    });
  });

  registerChatNamespace(chat);
  return io;
}
