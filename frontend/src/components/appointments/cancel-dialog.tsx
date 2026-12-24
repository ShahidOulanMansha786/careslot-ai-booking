'use client';

import { toast } from 'sonner';
import type { Appointment } from '@careslot/shared';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog';
import { useCancelAppointment } from '@/hooks/use-appointments';
import { ApiError } from '@/lib/api';
import { formatLongDay, formatTime } from '@/lib/datetime';

interface Props {
  appointment: Appointment;
  timezone: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CancelDialog({ appointment, timezone, open, onOpenChange }: Props) {
  const cancel = useCancelAppointment();

  const onConfirm = async () => {
    try {
      await cancel.mutateAsync(appointment.id);
      toast.success('Appointment cancelled. The time is free again.');
      onOpenChange(false);
    } catch {
      // The error is shown inside the dialog
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) cancel.reset();
        onOpenChange(next);
      }}
    >
      <DialogContent
        title="Cancel this appointment?"
        description={`${appointment.service.name} on ${formatLongDay(appointment.startsAt, timezone)} at ${formatTime(appointment.startsAt, timezone)}.`}
      >
        {cancel.error && (
          <Alert className="mb-4">
            {cancel.error instanceof ApiError
              ? cancel.error.message
              : 'Could not cancel. Please try again.'}
          </Alert>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <DialogClose asChild>
            <Button variant="outline">Keep it</Button>
          </DialogClose>
          <Button variant="destructive" onClick={onConfirm} loading={cancel.isPending}>
            Yes, cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
