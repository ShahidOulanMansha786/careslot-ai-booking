import { io, type Socket } from 'socket.io-client';
import {
  CHAT_NAMESPACE,
  type ClientToServerEvents,
  type ServerToClientEvents,
} from '@careslot/shared';

export type ChatSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export function createChatSocket(): ChatSocket {
  const base = process.env.NEXT_PUBLIC_SOCKET_URL ?? '';
  return io(`${base}${CHAT_NAMESPACE}`, {
    path: '/socket.io',
    withCredentials: true,
    transports: ['websocket', 'polling'],
    reconnectionDelay: 1_000,
    reconnectionDelayMax: 8_000,
  });
}
