'use client';

import { CalendarClock, MessageSquare, X } from 'lucide-react';
import { useState } from 'react';
import type { Appointment } from '@careslot/shared';
import { Stamp } from '@/components/brand/stamp';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { dateParts, formatDay, formatTime } from '@/lib/datetime';
import { cn } from '@/lib/utils';
import { CancelDialog } from './cancel-dialog';
import { RescheduleDialog } from './reschedule-dialog';

const STATUS = {
  pending: { label: 'Pending', tone: 'muted' },
  confirmed: { label: 'Confirmed', tone: 'success' }, // shown as the clinic stamp instead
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
  const confirmed = appointment.status === 'confirmed';
  const canChange = appointment.status === 'pending' || appointment.status === 'confirmed';

  return (
    <article
      className={cn(
        'slip relative flex flex-col gap-4 rounded-sm p-4 sm:flex-row sm:items-center',
        highlight && 'border-solid border-letterhead',
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div
          className={cn(
            'grid size-14 shrink-0 place-content-center rounded-sm text-center leading-none',
            highlight ? 'bg-primary text-primary-foreground' : 'bg-primary-soft text-primary',
          )}
        >
          <span className="text-lg font-semibold">{day}</span>
          <span className="mt-1 text-[11px] font-medium uppercase">{month}</span>
        </div>
        <div className={cn('min-w-0', confirmed && 'max-sm:pr-16')}>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-medium">{appointment.service.name}</h3>
            {!confirmed && <Badge tone={status.tone}>{status.label}</Badge>}
            {appointment.source === 'chat' && (
              <Badge tone="primary">
                <MessageSquare className="size-3" aria-hidden />
                Booked in chat
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatDay(appointment.startsAt, timezone)} ·{' '}
            <span className="whitespace-nowrap">
              {formatTime(appointment.startsAt, timezone)} –{' '}
              {formatTime(appointment.endsAt, timezone)}
            </span>
          </p>
          {appointment.notes && (
            <p className="mt-1 truncate text-xs text-muted-foreground">Note: {appointment.notes}</p>
          )}
        </div>
        {confirmed && (
          <Stamp
            size={92}
            className="max-sm:absolute max-sm:-top-5 max-sm:-right-2 sm:ml-auto sm:shrink-0"
          />
        )}
      </div>

      {canChange && (
        <div className="flex gap-2 sm:shrink-0 sm:flex-col">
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
            className="flex-1 text-destructive sm:flex-none"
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
