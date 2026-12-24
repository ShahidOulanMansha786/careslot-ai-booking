import type { Namespace } from 'socket.io';
import type { ClientToServerEvents, ServerToClientEvents } from '@careslot/shared';

type ChatNamespace = Namespace<ClientToServerEvents, ServerToClientEvents>;
type EventName = keyof ServerToClientEvents;
type Payload<E extends EventName> = Parameters<ServerToClientEvents[E]>[0];
type Emitter = { emit(event: string, payload: unknown): boolean };

let namespace: ChatNamespace | null = null;

export const sessionRoom = (sessionId: string) => `session:${sessionId}`;
export const userRoom = (userId: string) => `user:${userId}`;

export function registerChatNamespace(nsp: ChatNamespace | null) {
  namespace = nsp;
}

// The service layer pushes events through here, so REST and socket requests
// both reach every open tab. Without a socket server (tests) it does nothing.
function emit<E extends EventName>(room: string, event: E, payload: Payload<E>) {
  if (!namespace) return;
  (namespace.to(room) as unknown as Emitter).emit(event, payload);
}

export function emitToSession<E extends EventName>(
  sessionId: string,
  event: E,
  payload: Payload<E>,
) {
  emit(sessionRoom(sessionId), event, payload);
}

export function emitToUser<E extends EventName>(userId: string, event: E, payload: Payload<E>) {
  emit(userRoom(userId), event, payload);
}
