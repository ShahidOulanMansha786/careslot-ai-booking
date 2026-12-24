'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { ChatHistory, SendMessageResult } from '@careslot/shared';
import { api, ApiError } from '@/lib/api';
import { takePendingRequest } from '@/lib/pending';
import { createChatSocket, type ChatSocket } from '@/lib/socket';
import { chatReducer, initialChatState, type ChatState, type UiMessage } from './chat-state';

export type Connection = 'connecting' | 'online' | 'offline';

interface ChatContextValue {
  state: ChatState;
  connection: Connection;
  sendError: string | null;
  send: (text: string) => void;
  retry: (message: UiMessage) => void;
  newChat: () => void;
  reload: () => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

const ACK_TIMEOUT_MS = 10_000;

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const qc = useQueryClient();
  const [state, dispatch] = useReducer(chatReducer, initialChatState);
  const [connection, setConnection] = useState<Connection>('connecting');
  const [sendError, setSendError] = useState<string | null>(null);
  const socketRef = useRef<ChatSocket | null>(null);
  const sessionId = state.session?.id;

  const load = useCallback(async (fresh = false) => {
    dispatch({ type: 'loading' });
    try {
      const history = fresh
        ? await api<ChatHistory>('/chat/sessions', { method: 'POST' })
        : await api<ChatHistory>('/chat/session');
      dispatch({ type: 'loaded', history });
    } catch {
      dispatch({ type: 'error' });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const socket = createChatSocket();
    socketRef.current = socket;
    socket.on('connect', () => setConnection('online'));
    socket.on('disconnect', () => setConnection('offline'));
    socket.on('connect_error', () => setConnection('offline'));
    socket.on('message:new', (message) => dispatch({ type: 'received', message }));
    socket.on('assistant:typing', ({ sessionId: id, typing }) =>
      dispatch({ type: 'typing', sessionId: id, typing }),
    );
    socket.on('booking:confirmed', () => {
      void qc.invalidateQueries({ queryKey: ['appointments'] });
      void qc.invalidateQueries({ queryKey: ['availability'] });
    });
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [qc]);

  // Join the room for the current chat, and catch up on anything missed while offline
  useEffect(() => {
    const socket = socketRef.current;
    if (!sessionId || !socket || connection !== 'online') return;
    socket.emit('session:join', { sessionId }, () => undefined);
    api<ChatHistory>(`/chat/sessions/${sessionId}/messages`)
      .then((history) => dispatch({ type: 'merge', messages: history.messages }))
      .catch(() => undefined);
  }, [sessionId, connection]);

  const deliver = useCallback(
    async (text: string, clientId: string) => {
      if (!sessionId) return;
      setSendError(null);
      try {
        const socket = socketRef.current;
        if (socket?.connected) {
          const res = await socket
            .timeout(ACK_TIMEOUT_MS)
            .emitWithAck('message:send', { sessionId, text, clientId });
          if (!res.ok) throw new ApiError(0, res.error.code, res.error.message);
          dispatch({ type: 'delivered', clientId, message: res.data });
        } else {
          // REST fallback keeps the chat usable when WebSockets are blocked
          const res = await api<SendMessageResult>(`/chat/sessions/${sessionId}/messages`, {
            method: 'POST',
            json: { text, clientId },
          });
          dispatch({ type: 'delivered', clientId, message: res.message });
          res.replies.forEach((message) => dispatch({ type: 'received', message }));
        }
      } catch (err) {
        dispatch({ type: 'failed', clientId });
        setSendError(
          err instanceof ApiError ? err.message : 'Message not sent. Check your connection.',
        );
      }
    },
    [sessionId],
  );

  // A request written on the public page before sign-up is sent once the chat is ready
  const pendingSent = useRef(false);
  useEffect(() => {
    if (state.status !== 'ready' || pendingSent.current) return;
    const timer = setTimeout(() => {
      if (pendingSent.current) return;
      pendingSent.current = true;
      const text = takePendingRequest();
      if (!text) return;
      const clientId = crypto.randomUUID();
      dispatch({ type: 'optimistic', clientId, text });
      void deliver(text, clientId);
    });
    return () => clearTimeout(timer);
  }, [state.status, deliver]);

  const value = useMemo<ChatContextValue>(
    () => ({
      state,
      connection,
      sendError,
      send: (text) => {
        const clientId = crypto.randomUUID();
        dispatch({ type: 'optimistic', clientId, text });
        void deliver(text, clientId);
      },
      retry: (message) => {
        dispatch({ type: 'retrying', clientId: message.id });
        void deliver(message.content, message.id);
      },
      newChat: () => {
        setSendError(null);
        load(true).catch(() => toast.error('Could not start a new chat.'));
      },
      reload: () => void load(),
    }),
    [state, connection, sendError, deliver, load],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used inside ChatProvider');
  return ctx;
}
