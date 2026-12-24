'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import type { Appointment } from '@careslot/shared';
import { DayPicker } from '@/components/booking/day-picker';
import { SlotPicker } from '@/components/booking/slot-picker';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog';
import { useAvailability, useClinic, useRescheduleAppointment } from '@/hooks/use-appointments';
import { ApiError } from '@/lib/api';
import { dateKey, formatLongDay, formatTime } from '@/lib/datetime';

interface Props {
  appointment: Appointment;
  timezone: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RescheduleDialog({ appointment, timezone, open, onOpenChange }: Props) {
  const clinic = useClinic();
  const move = useRescheduleAppointment();
  const [date, setDate] = useState(() => dateKey(new Date(appointment.startsAt), timezone));
  const [startsAt, setStartsAt] = useState<string>();
  const availability = useAvailability({
    serviceId: open ? appointment.service.id : undefined,
    date,
    excludeId: appointment.id,
  });

  const onConfirm = async () => {
    if (!startsAt) return;
    try {
      await move.mutateAsync({ id: appointment.id, startsAt });
      toast.success(
        `Moved to ${formatLongDay(startsAt, timezone)} at ${formatTime(startsAt, timezone)}.`,
      );
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'SLOT_TAKEN') setStartsAt(undefined);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          move.reset();
          setStartsAt(undefined);
        }
        onOpenChange(next);
      }}
    >
      <DialogContent
        title="Pick a new time"
        description={`${appointment.service.name} · now ${formatLongDay(appointment.startsAt, timezone)} at ${formatTime(appointment.startsAt, timezone)}`}
        className="sm:max-w-xl"
      >
        <div className="space-y-5">
          {clinic.data && (
            <DayPicker
              timezone={timezone}
              hours={clinic.data.hours}
              value={date}
              onChange={(value) => {
                setDate(value);
                setStartsAt(undefined);
              }}
            />
          )}
          <SlotPicker
            timezone={timezone}
            availability={availability.data}
            loading={availability.isFetching}
            error={availability.isError}
            value={startsAt}
            onChange={setStartsAt}
            onRetry={() => availability.refetch()}
          />
          {move.error && (
            <Alert>
              {move.error instanceof ApiError
                ? move.error.message
                : 'Could not move it. Please try again.'}
            </Alert>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button variant="outline">Keep current time</Button>
            </DialogClose>
            <Button onClick={onConfirm} disabled={!startsAt} loading={move.isPending}>
              Move appointment
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
