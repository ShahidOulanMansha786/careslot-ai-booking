import type {
  Appointment,
  ChatHistory,
  ChatMessage,
  ChatSession,
  SendMessageResult,
} from '@careslot/shared';
import { clinicNow, dayLabel, formatTimeLabel } from '../../lib/clinic-time';
import { AppError } from '../../lib/app-error';
import { logger } from '../../lib/logger';
import type { SessionClaims } from '../../lib/session';
import { formOnlyAssistant, WELCOME_MESSAGE, type Assistant } from './assistant';
import { emitToSession } from './chat-events';
import * as repo from './chat.repository';

const HISTORY_FOR_ASSISTANT = 20;
const HISTORY_FOR_CLIENT = 100;

let assistant: Assistant = formOnlyAssistant;

export function setAssistant(next: Assistant) {
  assistant = next;
}

const ownerOf = (claims: SessionClaims) => ({
  businessId: claims.businessId,
  userId: claims.userId,
});

async function requireSession(claims: SessionClaims, sessionId: string): Promise<ChatSession> {
  const session = await repo.findSession(ownerOf(claims), sessionId);
  if (!session) throw AppError.notFound('Chat not found.');
  return session;
}

async function startSession(claims: SessionClaims): Promise<ChatHistory> {
  const session = await repo.createSession(ownerOf(claims));
  const welcome = await repo.insertMessage(session.id, 'assistant', WELCOME_MESSAGE);
  return { session, messages: [welcome] };
}

export async function currentSession(claims: SessionClaims): Promise<ChatHistory> {
  const session = await repo.findLatestActiveSession(ownerOf(claims));
  if (!session) return startSession(claims);
  return { session, messages: await repo.recentMessages(session.id, HISTORY_FOR_CLIENT) };
}

export async function newSession(claims: SessionClaims): Promise<ChatHistory> {
  await repo.closeActiveSessions(ownerOf(claims));
  return startSession(claims);
}

export async function listSessions(claims: SessionClaims): Promise<ChatSession[]> {
  return repo.listSessions(ownerOf(claims), 20);
}

export async function history(claims: SessionClaims, sessionId: string): Promise<ChatHistory> {
  const session = await requireSession(claims, sessionId);
  return { session, messages: await repo.recentMessages(session.id, HISTORY_FOR_CLIENT) };
}

export async function assertSessionAccess(claims: SessionClaims, sessionId: string): Promise<void> {
  await requireSession(claims, sessionId);
}

// Replies for one chat run one after another, so two quick messages never race on the same draft.
// In-memory, so it covers one API instance (see known limits in the docs).
const replyQueues = new Map<string, Promise<unknown>>();

function enqueue<T>(sessionId: string, task: () => Promise<T>): Promise<T> {
  const previous = replyQueues.get(sessionId) ?? Promise.resolve();
  const next = previous.catch(() => undefined).then(task);
  replyQueues.set(sessionId, next);
  void next.finally(() => {
    if (replyQueues.get(sessionId) === next) replyQueues.delete(sessionId);
  });
  return next;
}

async function reply(claims: SessionClaims, sessionId: string): Promise<ChatMessage[]> {
  emitToSession(sessionId, 'assistant:typing', { sessionId, typing: true });
  try {
    const session = await requireSession(claims, sessionId);
    const recent = await repo.recentMessages(sessionId, HISTORY_FOR_ASSISTANT);
    const answer = await assistant({ claims, session, history: recent });
    if (answer.draft) await repo.updateDraft(sessionId, answer.draft);
    const message = await repo.insertMessage(
      sessionId,
      'assistant',
      answer.content,
      answer.metadata,
    );
    emitToSession(sessionId, 'message:new', message);
    return [message];
  } catch (err) {
    logger.error({ err, sessionId }, 'assistant reply failed');
    const message = await repo.insertMessage(
      sessionId,
      'assistant',
      'Sorry, something went wrong on my side. You can use the booking form instead.',
      { fallback: true },
    );
    emitToSession(sessionId, 'message:new', message);
    return [message];
  } finally {
    emitToSession(sessionId, 'assistant:typing', { sessionId, typing: false });
  }
}

// Saves the user's message right away and starts the reply.
// Socket callers ack the saved message at once; REST callers wait for the reply.
export async function sendMessage(
  claims: SessionClaims,
  sessionId: string,
  input: { text: string; clientId?: string },
): Promise<{ message: ChatMessage; replies: Promise<ChatMessage[]> }> {
  const session = await requireSession(claims, sessionId);
  if (session.status !== 'active') {
    throw new AppError(409, 'CONFLICT', 'This chat is closed. Start a new chat to continue.');
  }
  const message = await repo.insertMessage(sessionId, 'user', input.text, {
    clientId: input.clientId,
  });
  emitToSession(sessionId, 'message:new', message);
  return { message, replies: enqueue(sessionId, () => reply(claims, sessionId)) };
}

export async function sendMessageAndWait(
  claims: SessionClaims,
  sessionId: string,
  input: { text: string; clientId?: string },
): Promise<SendMessageResult> {
  const { message, replies } = await sendMessage(claims, sessionId, input);
  return { message, replies: await replies };
}

// Called after a booking made from this chat, so the conversation shows the result
export async function recordChatBooking(
  sessionId: string,
  appointment: Appointment,
  timezone: string,
): Promise<void> {
  const local = clinicNow(timezone, new Date(appointment.startsAt));
  const day = dayLabel(local.date, clinicNow(timezone).date);
  const text = `Booked! ${appointment.service.name}, ${day} at ${formatTimeLabel(appointment.startsAt, timezone)}. You'll find it on your dashboard. Anything else I can help with?`;
  await repo.updateDraft(sessionId, {});
  const message = await repo.insertMessage(sessionId, 'assistant', text, {
    appointmentId: appointment.id,
  });
  emitToSession(sessionId, 'message:new', message);
}
