import type { ChatHistory, ChatMessage, ChatSession } from '@careslot/shared';

export interface UiMessage extends ChatMessage {
  delivery?: 'sending' | 'failed';
}

export interface ChatState {
  status: 'loading' | 'ready' | 'error';
  session?: ChatSession;
  messages: UiMessage[];
  typing: boolean;
}

export type ChatAction =
  | { type: 'loading' }
  | { type: 'error' }
  | { type: 'loaded'; history: ChatHistory }
  | { type: 'merge'; messages: ChatMessage[] }
  | { type: 'optimistic'; clientId: string; text: string }
  | { type: 'delivered'; clientId: string; message: ChatMessage }
  | { type: 'failed'; clientId: string }
  | { type: 'retrying'; clientId: string }
  | { type: 'received'; message: ChatMessage }
  | { type: 'typing'; sessionId: string; typing: boolean };

export const initialChatState: ChatState = { status: 'loading', messages: [], typing: false };

function sortByTime(messages: UiMessage[]) {
  return [...messages].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

// Adds or replaces a server message. A message we sent ourselves replaces its
// optimistic copy (matched by clientId), so it never shows twice.
function upsert(messages: UiMessage[], message: ChatMessage): UiMessage[] {
  const clientId = message.metadata.clientId;
  const rest = messages.filter((m) => m.id !== message.id && !(clientId && m.id === clientId));
  return sortByTime([...rest, message]);
}

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'loading':
      return { ...state, status: 'loading' };
    case 'error':
      return { ...state, status: 'error' };
    case 'loaded':
      return {
        status: 'ready',
        session: action.history.session,
        messages: action.history.messages,
        typing: false,
      };
    case 'merge': {
      const pending = state.messages.filter((m) => m.delivery);
      return { ...state, messages: action.messages.reduce(upsert, pending) };
    }
    case 'optimistic':
      return {
        ...state,
        messages: [
          ...state.messages,
          {
            id: action.clientId,
            sessionId: state.session?.id ?? '',
            role: 'user',
            content: action.text,
            metadata: { clientId: action.clientId },
            createdAt: new Date().toISOString(),
            delivery: 'sending',
          },
        ],
      };
    case 'delivered':
      return { ...state, messages: upsert(state.messages, action.message) };
    case 'failed':
    case 'retrying':
      return {
        ...state,
        messages: state.messages.map((m) =>
          m.id === action.clientId
            ? { ...m, delivery: action.type === 'failed' ? 'failed' : 'sending' }
            : m,
        ),
      };
    case 'received':
      if (action.message.sessionId !== state.session?.id) return state;
      return {
        ...state,
        messages: upsert(state.messages, action.message),
        typing: action.message.role === 'assistant' ? false : state.typing,
      };
    case 'typing':
      return action.sessionId === state.session?.id ? { ...state, typing: action.typing } : state;
  }
}
