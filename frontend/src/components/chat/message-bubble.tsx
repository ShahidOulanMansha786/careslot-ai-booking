'use client';

import { AlertCircle, CalendarPlus, CheckCircle2, RotateCw } from 'lucide-react';
import type { BookingDraftData } from '@careslot/shared';
import { Mark } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import { formatTime } from '@/lib/datetime';
import { cn } from '@/lib/utils';
import { BookingConfirmCard } from './booking-confirm-card';
import type { UiMessage } from './chat-state';

interface Props {
  message: UiMessage;
  timezone: string;
  chatSessionId?: string;
  /** Only the newest assistant message has working buttons */
  active: boolean;
  booked: boolean;
  onRetry: (message: UiMessage) => void;
  onSend: (text: string) => void;
  onOpenForm: (draft?: BookingDraftData) => void;
}

const chip =
  'rounded-full border border-sand-strong bg-card px-3.5 py-1.5 text-sm font-medium text-forest-deep tabular-nums transition-colors hover:border-forest hover:bg-forest hover:text-primary-foreground disabled:pointer-events-none disabled:opacity-50';

export function MessageBubble(props: Props) {
  const { message, timezone, chatSessionId, active, booked, onRetry, onSend, onOpenForm } = props;
  const mine = message.role === 'user';
  const meta = message.metadata;
  const time = formatTime(message.createdAt, timezone);

  return (
    <li className={cn('flex gap-2', mine ? 'justify-end' : 'justify-start')}>
      {!mine && <Mark className="mt-0.5 size-8" />}
      <div className={cn('flex max-w-[85%] flex-col gap-2', mine && 'items-end')}>
        <div
          className={cn(
            'rounded-2xl px-4 py-2.5 text-sm leading-relaxed wrap-break-word whitespace-pre-wrap',
            mine
              ? 'rounded-br-md bg-forest text-primary-foreground'
              : 'rounded-bl-md border border-sand bg-card',
            message.delivery === 'sending' && 'opacity-70',
            message.delivery === 'failed' && 'bg-destructive-soft text-destructive',
            meta.appointmentId && 'border-forest/20 bg-forest-soft text-forest-deep',
          )}
        >
          <span className="sr-only">{mine ? 'You said: ' : 'Assistant said: '}</span>
          {meta.appointmentId && (
            <CheckCircle2
              className="mr-1.5 inline size-4 -translate-y-px text-forest"
              aria-hidden
            />
          )}
          {message.content}
        </div>

        {meta.slots && meta.slots.length > 0 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Free times">
            {meta.slots.map((slot) => {
              const label = formatTime(slot.startsAt, timezone);
              return (
                <button
                  key={slot.startsAt}
                  type="button"
                  className={chip}
                  disabled={!active}
                  onClick={() => onSend(label)}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        {meta.suggestions && meta.suggestions.length > 0 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Suggestions">
            {meta.suggestions.map((s) => (
              <button
                key={s}
                type="button"
                className={chip}
                disabled={!active}
                onClick={() => onSend(s)}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {meta.confirm && meta.draft && (
          <BookingConfirmCard
            draft={meta.draft}
            chatSessionId={chatSessionId}
            active={active}
            booked={booked}
            onChange={() => onOpenForm(meta.draft)}
            onAskOtherTimes={() => onSend('That time is taken. Show me other times.')}
          />
        )}

        {meta.fallback && (
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => onOpenForm(meta.draft)}
          >
            <CalendarPlus aria-hidden />
            Open booking form
          </Button>
        )}

        <span className="px-1 text-[11px] text-stone">
          {message.delivery === 'sending' && 'Sending…'}
          {message.delivery === 'failed' && (
            <span className="inline-flex items-center gap-1 text-destructive">
              <AlertCircle className="size-3" aria-hidden />
              Not sent ·{' '}
              <button
                type="button"
                onClick={() => onRetry(message)}
                className="inline-flex items-center gap-0.5 font-medium underline-offset-2 hover:underline"
              >
                <RotateCw className="size-3" aria-hidden />
                Retry
              </button>
            </span>
          )}
          {!message.delivery && time}
        </span>
      </div>
    </li>
  );
}
