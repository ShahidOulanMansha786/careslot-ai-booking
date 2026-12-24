import type { BookingDraftData, ChatMessage, ChatMessageMeta, ChatSession } from '@careslot/shared';
import type { SessionClaims } from '../../lib/session';

export interface AssistantInput {
  claims: SessionClaims;
  session: ChatSession;
  history: ChatMessage[];
}

export interface AssistantReply {
  content: string;
  metadata?: ChatMessageMeta;
  draft?: BookingDraftData;
}

export type Assistant = (input: AssistantInput) => Promise<AssistantReply>;

export const WELCOME_MESSAGE =
  'Hi! I\'m the CareSlot assistant. Tell me what you need, for example "a dental cleaning next Tuesday afternoon", and I\'ll find a free time.';

// Placeholder until the AI booking assistant is plugged in.
// It keeps the chat usable by sending the patient to the booking form.
export const formOnlyAssistant: Assistant = async () => ({
  content: 'I can help you book. Please use the form below to pick a service and a free time.',
  metadata: { fallback: true },
});
