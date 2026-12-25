'use client';

import { CalendarClock, Check, MessageSquare, X } from 'lucide-react';
import { useState } from 'react';
import type { Appointment } from '@careslot/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { dateParts, formatDay, formatTime } from '@/lib/datetime';
import { cn } from '@/lib/utils';
import { CancelDialog } from './cancel-dialog';
import { RescheduleDialog } from './reschedule-dialog';

const STATUS = {
  pending: { label: 'Pending', tone: 'muted' },
  confirmed: { label: 'Confirmed', tone: 'success' },
  completed: { label: 'Completed', tone: 'muted' },
  cancelled: { label: 'Cancelled', tone: 'destructive' },
} as const;

export function AppointmentCard({
  appointment,
  timezone,
  highlight,
}: {
  appointment: Appointment;
  timezone: string;
  highlight?: boolean;
}) {
  const [dialog, setDialog] = useState<'cancel' | 'move' | null>(null);
  const { day, month } = dateParts(appointment.startsAt, timezone);
  const status = STATUS[appointment.status];
  // Past visits come back as 'completed', so active status means it can still change
  const canChange = appointment.status === 'pending' || appointment.status === 'confirmed';

  return (
    <article
      className={cn(
        'flex flex-col gap-5 rounded-2xl border border-sand bg-card p-5 transition-shadow sm:flex-row sm:items-center',
        highlight ? 'shadow-lift' : 'hover:shadow-soft',
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div
          className={cn(
            'grid size-16 shrink-0 place-content-center rounded-2xl text-center leading-none',
            highlight ? 'bg-forest text-primary-foreground' : 'bg-linen text-forest-deep',
          )}
        >
          <span className="font-display text-2xl">{day}</span>
          <span className="mt-1 text-[11px] font-medium uppercase">{month}</span>
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-medium text-forest-deep">{appointment.service.name}</h3>
            <Badge tone={status.tone}>
              {appointment.status === 'confirmed' && <Check className="size-3" aria-hidden />}
              {status.label}
            </Badge>
            {appointment.source === 'chat' && (
              <Badge tone="muted">
                <MessageSquare className="size-3" aria-hidden />
                Booked in chat
              </Badge>
            )}
          </div>
          <p className="mt-1.5 text-sm text-stone">
            {formatDay(appointment.startsAt, timezone)} ·{' '}
            <span className="whitespace-nowrap">
              {formatTime(appointment.startsAt, timezone)} –{' '}
              {formatTime(appointment.endsAt, timezone)}
            </span>
          </p>
          {appointment.notes && (
            <p className="mt-1 truncate text-xs text-stone">Note: {appointment.notes}</p>
          )}
        </div>
      </div>

      {canChange && (
        <div className="flex gap-2 sm:shrink-0">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 sm:flex-none"
            onClick={() => setDialog('move')}
          >
            <CalendarClock aria-hidden />
            Reschedule
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="flex-1 text-destructive hover:bg-destructive-soft sm:flex-none"
            onClick={() => setDialog('cancel')}
          >
            <X aria-hidden />
            Cancel
          </Button>
        </div>
      )}

      <CancelDialog
        appointment={appointment}
        timezone={timezone}
        open={dialog === 'cancel'}
        onOpenChange={(open) => setDialog(open ? 'cancel' : null)}
      />
      <RescheduleDialog
        appointment={appointment}
        timezone={timezone}
        open={dialog === 'move'}
        onOpenChange={(open) => setDialog(open ? 'move' : null)}
      />
    </article>
  );
}
