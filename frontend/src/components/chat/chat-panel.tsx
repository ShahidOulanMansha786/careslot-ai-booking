'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { BookingDraftData } from '@careslot/shared';
import { CalendarPlus, Loader2, SquarePen, X } from 'lucide-react';
import { toast } from 'sonner';
import { Mark } from '@/components/brand/logo';
import { BookingForm, type BookingDraft } from '@/components/booking/booking-form';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useClinic } from '@/hooks/use-appointments';
import { formatLongDay, formatTime } from '@/lib/datetime';
import { cn } from '@/lib/utils';
import { useChat } from './chat-provider';
import { Composer } from './composer';
import { ConnectionBadge } from './connection-badge';
import { MessageBubble } from './message-bubble';
import { TypingIndicator } from './typing-indicator';

const QUICK_REPLIES = [
  'Book a general checkup tomorrow morning',
  'Dental cleaning next week',
  'What times are free on Saturday?',
];

export function ChatPanel({ className, onClose }: { className?: string; onClose?: () => void }) {
  const { state, connection, sendError, send, retry, newChat, reload } = useChat();
  const clinic = useClinic();
  const [formOpen, setFormOpen] = useState(false);
  const [formDraft, setFormDraft] = useState<BookingDraft | undefined>();
  const listRef = useRef<HTMLUListElement>(null);
  const timezone = clinic.data?.timezone ?? 'UTC';
  const onlyWelcome =
    state.messages.length <= 1 && state.messages.every((m) => m.role === 'assistant');

  const lastAssistantId = useMemo(
    () => [...state.messages].reverse().find((m) => m.role === 'assistant')?.id,
    [state.messages],
  );
  // A confirm card counts as booked once a later message reports the appointment
  const bookedAfter = useMemo(() => {
    const ids = new Set<string>();
    let seenBooking = false;
    for (const m of [...state.messages].reverse()) {
      if (m.metadata.appointmentId) seenBooking = true;
      if (seenBooking && m.metadata.confirm) ids.add(m.id);
    }
    return ids;
  }, [state.messages]);

  const openForm = (draft?: BookingDraftData) => {
    setFormDraft(
      draft
        ? {
            serviceId: draft.serviceId,
            date: draft.date,
            startsAt: draft.startsAt,
            notes: draft.notes,
          }
        : undefined,
    );
    setFormOpen(true);
  };

  useEffect(() => {
    listRef.current?.lastElementChild?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [state.messages.length, state.typing]);

  return (
    <section
      aria-label="Chat with the booking assistant"
      className={cn(
        'flex min-h-0 flex-col overflow-hidden rounded-3xl border border-sand bg-ivory shadow-soft',
        className,
      )}
    >
      <header className="flex items-center gap-3 border-b border-sand bg-card px-5 py-4">
        <Mark className="size-10" />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-lg leading-tight text-forest-deep">Booking assistant</h2>
          {connection === 'online' ? (
            <p className="text-xs text-stone">CareSlot Family Clinic</p>
          ) : (
            <ConnectionBadge connection={connection} />
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={newChat}
          aria-label="Start a new chat"
          title="New chat"
        >
          <SquarePen aria-hidden />
        </Button>
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close chat">
            <X aria-hidden />
          </Button>
        )}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {state.status === 'loading' && (
          <div className="grid h-full place-items-center" role="status">
            <Loader2 className="size-5 animate-spin text-muted-foreground" aria-hidden />
            <span className="sr-only">Loading chat</span>
          </div>
        )}
        {state.status === 'error' && (
          <div className="space-y-3">
            <Alert>We could not load the chat.</Alert>
            <Button variant="outline" size="sm" onClick={reload}>
              Try again
            </Button>
          </div>
        )}
        {state.status === 'ready' && (
          <>
            <ul
              ref={listRef}
              role="log"
              aria-live="polite"
              aria-relevant="additions"
              className="space-y-4"
            >
              {state.messages.map((m) => (
                <MessageBubble
                  key={m.id}
                  message={m}
                  timezone={timezone}
                  chatSessionId={state.session?.id}
                  active={m.id === lastAssistantId && !state.typing}
                  booked={bookedAfter.has(m.id)}
                  onRetry={retry}
                  onSend={send}
                  onOpenForm={openForm}
                />
              ))}
            </ul>
            {state.typing && (
              <div className="mt-4">
                <TypingIndicator />
              </div>
            )}
            {onlyWelcome && (
              <div className="mt-5 flex flex-col items-start gap-2">
                {QUICK_REPLIES.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => send(q)}
                    className="rounded-full border border-sand-strong bg-card px-3.5 py-2 text-left text-sm text-forest-deep transition-colors hover:border-forest/40 hover:bg-forest-soft"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <footer className="space-y-2 border-t border-sand bg-card p-3 sm:p-4">
        {sendError && <Alert className="py-2 text-xs">{sendError}</Alert>}
        <Composer disabled={state.status !== 'ready'} onSend={send} />
        <button
          type="button"
          onClick={() => openForm()}
          className="inline-flex items-center gap-1.5 px-1 text-xs text-stone hover:text-forest-deep"
        >
          <CalendarPlus className="size-3.5" aria-hidden />
          Prefer a form? Book without chatting
        </button>
      </footer>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent
          title="Book an appointment"
          description="Times are shown in clinic time."
          className="sm:max-w-2xl"
        >
          <BookingForm
            key={JSON.stringify(formDraft ?? {})}
            initial={formDraft}
            source="chat"
            chatSessionId={state.session?.id}
            onBooked={(a) => {
              setFormOpen(false);
              toast.success(
                `Booked: ${a.service.name} on ${formatLongDay(a.startsAt, timezone)} at ${formatTime(a.startsAt, timezone)}.`,
              );
            }}
          />
        </DialogContent>
      </Dialog>
    </section>
  );
}
