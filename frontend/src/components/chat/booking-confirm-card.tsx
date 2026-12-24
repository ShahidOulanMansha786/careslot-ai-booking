'use client';

import { CalendarCheck2, CheckCircle2, Clock, Pencil } from 'lucide-react';
import type { BookingDraftData } from '@careslot/shared';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useClinic, useCreateAppointment } from '@/hooks/use-appointments';
import { ApiError } from '@/lib/api';
import { formatLongDay, formatPrice, formatTime } from '@/lib/datetime';

interface Props {
  draft: BookingDraftData;
  chatSessionId?: string;
  active: boolean;
  booked: boolean;
  onChange: () => void;
  onAskOtherTimes: () => void;
}

export function BookingConfirmCard({
  draft,
  chatSessionId,
  active,
  booked,
  onChange,
  onAskOtherTimes,
}: Props) {
  const clinic = useClinic();
  const create = useCreateAppointment();
  const timezone = clinic.data?.timezone ?? 'UTC';
  const service = clinic.data?.services.find((s) => s.id === draft.serviceId);
  const slotTaken = create.error instanceof ApiError && create.error.code === 'SLOT_TAKEN';
  const done = booked || create.isSuccess;

  if (!draft.serviceId || !draft.startsAt) return null;

  const confirm = () =>
    create.mutate({
      serviceId: draft.serviceId!,
      startsAt: draft.startsAt!,
      notes: draft.notes,
      source: 'chat',
      chatSessionId,
    });

  return (
    <div className="w-full max-w-xs rounded-xl border bg-card p-3 shadow-xs">
      <p className="flex items-center gap-2 text-sm font-medium">
        <CalendarCheck2 className="size-4 text-primary" aria-hidden />
        {draft.serviceName ?? service?.name}
      </p>
      <dl className="mt-2 space-y-1 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <dt className="sr-only">When</dt>
          <Clock className="size-3.5" aria-hidden />
          <dd>
            {formatLongDay(draft.startsAt, timezone)} at {formatTime(draft.startsAt, timezone)}
          </dd>
        </div>
        {service && clinic.data && (
          <div className="pl-5.5">
            <dt className="sr-only">Length and price</dt>
            <dd>
              {service.durationMin} min · {formatPrice(service.priceCents, clinic.data.currency)}
            </dd>
          </div>
        )}
      </dl>

      {create.error && (
        <Alert className="mt-3 py-2 text-xs">
          {create.error instanceof ApiError
            ? create.error.message
            : 'Could not book. Please try again.'}
        </Alert>
      )}

      {done ? (
        <p
          className="mt-3 flex items-center gap-1.5 text-sm font-medium text-success"
          role="status"
        >
          <CheckCircle2 className="size-4" aria-hidden />
          Booked
        </p>
      ) : active ? (
        <div className="mt-3 flex gap-2">
          {slotTaken ? (
            <Button size="sm" className="flex-1" onClick={onAskOtherTimes}>
              Show other times
            </Button>
          ) : (
            <Button size="sm" className="flex-1" onClick={confirm} loading={create.isPending}>
              Confirm
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={onChange} disabled={create.isPending}>
            <Pencil aria-hidden />
            Change
          </Button>
        </div>
      ) : null}
    </div>
  );
}
