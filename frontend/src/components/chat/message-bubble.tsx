'use client';

import { AlertCircle, Bot, CalendarPlus, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { UiMessage } from './chat-state';

interface Props {
  message: UiMessage;
  timezone: string;
  onRetry: (message: UiMessage) => void;
  onOpenForm: () => void;
}

export function MessageBubble({ message, timezone, onRetry, onOpenForm }: Props) {
  const mine = message.role === 'user';
  const time = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(message.createdAt));

  return (
    <li className={cn('flex gap-2', mine ? 'justify-end' : 'justify-start')}>
      {!mine && (
        <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
          <Bot className="size-4" aria-hidden />
        </span>
      )}
      <div className={cn('flex max-w-[82%] flex-col gap-1', mine && 'items-end')}>
        <div
          className={cn(
            'rounded-2xl px-3.5 py-2 text-sm leading-relaxed whitespace-pre-wrap break-words',
            mine ? 'rounded-br-md bg-primary text-primary-foreground' : 'rounded-bl-md bg-muted',
            message.delivery === 'sending' && 'opacity-70',
            message.delivery === 'failed' && 'bg-destructive-soft text-destructive',
          )}
        >
          <span className="sr-only">{mine ? 'You said: ' : 'Assistant said: '}</span>
          {message.content}
        </div>

        {message.metadata.fallback && (
          <Button variant="outline" size="sm" onClick={onOpenForm}>
            <CalendarPlus aria-hidden />
            Open booking form
          </Button>
        )}

        <span className="px-1 text-[11px] text-muted-foreground">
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
