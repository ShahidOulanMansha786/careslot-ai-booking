import { z } from 'zod';
import type { Appointment, Slot } from './appointments';

export const CHAT_NAMESPACE = '/chat';
export const MAX_MESSAGE_LENGTH = 1000;

export type ChatRole = 'user' | 'assistant' | 'system';

export interface BookingDraftData {
  serviceId?: string;
  serviceName?: string;
  date?: string;
  time?: string;
  startsAt?: string;
  notes?: string;
  /** Internal: how many unclear messages in a row. Two means switch to the form. */
  unclearTurns?: number;
}

export interface ChatMessageMeta {
  clientId?: string;
  slots?: Slot[];
  suggestions?: string[];
  draft?: BookingDraftData;
  confirm?: boolean;
  fallback?: boolean;
  appointmentId?: string;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: ChatRole;
  content: string;
  metadata: ChatMessageMeta;
  createdAt: string;
}

export interface ChatSession {
  id: string;
  title: string | null;
  status: 'active' | 'closed';
  bookingDraft: BookingDraftData;
  lastMessageAt: string;
  createdAt: string;
}

export interface ChatHistory {
  session: ChatSession;
  messages: ChatMessage[];
}

export interface SendMessageResult {
  message: ChatMessage;
  replies: ChatMessage[];
}

export const sendMessageSchema = z.object({
  text: z.string().trim().min(1, 'Type a message').max(MAX_MESSAGE_LENGTH, 'Message is too long'),
  clientId: z.string().max(64).optional(),
});

export const socketSendSchema = sendMessageSchema.extend({ sessionId: z.uuid() });
export const socketJoinSchema = z.object({ sessionId: z.uuid() });

export type SendMessageInput = z.input<typeof sendMessageSchema>;

export type Ack<T> =
  { ok: true; data: T } | { ok: false; error: { code: string; message: string } };

export interface ClientToServerEvents {
  'session:join': (payload: { sessionId: string }, ack: (res: Ack<null>) => void) => void;
  'message:send': (
    payload: { sessionId: string; text: string; clientId?: string },
    ack: (res: Ack<ChatMessage>) => void,
  ) => void;
}

export interface ServerToClientEvents {
  'assistant:typing': (payload: { sessionId: string; typing: boolean }) => void;
  'message:new': (message: ChatMessage) => void;
  'booking:confirmed': (payload: { sessionId?: string; appointment: Appointment }) => void;
}
