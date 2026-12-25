'use client';

import { useMemo, useState } from 'react';
import type { Appointment, AppointmentSource } from '@careslot/shared';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useAvailability, useClinic, useCreateAppointment } from '@/hooks/use-appointments';
import { ApiError } from '@/lib/api';
import { bookableDays, formatLongDay, formatPrice, formatTime } from '@/lib/datetime';
import { DayPicker } from './day-picker';
import { ServicePicker } from './service-picker';
import { SlotPicker } from './slot-picker';

export interface BookingDraft {
  serviceId?: string;
  date?: string;
  startsAt?: string;
  notes?: string;
}

interface BookingFormProps {
  initial?: BookingDraft;
  source?: AppointmentSource;
  chatSessionId?: string;
  onBooked: (appointment: Appointment) => void;
}

export function BookingForm({
  initial,
  source = 'form',
  chatSessionId,
  onBooked,
}: BookingFormProps) {
  const clinic = useClinic();
  const create = useCreateAppointment();
  const [serviceId, setServiceId] = useState(initial?.serviceId);
  const [date, setDate] = useState(initial?.date);
  const [startsAt, setStartsAt] = useState(initial?.startsAt);
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [error, setError] = useState<string | null>(null);

  const timezone = clinic.data?.timezone ?? 'UTC';
  const openDays = useMemo(
    () => bookableDays(timezone, clinic.data?.hours ?? [], 30).filter((d) => d.open),
    [clinic.data, timezone],
  );
  const selectedDate = date ?? openDays[0]?.date;

  const availability = useAvailability({ serviceId, date: selectedDate });
  const service = clinic.data?.services.find((s) => s.id === serviceId);

  const pickDate = (value: string) => {
    setDate(value);
    setStartsAt(undefined);
    setError(null);
  };

  const submit = async () => {
    if (!serviceId || !startsAt) return;
    setError(null);
    try {
      const appointment = await create.mutateAsync({
        serviceId,
        startsAt,
        notes: notes.trim() || undefined,
        source,
        chatSessionId,
      });
      onBooked(appointment);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'SLOT_TAKEN') setStartsAt(undefined);
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    }
  };

  if (clinic.isPending) {
    return (
      <div className="space-y-4" role="status" aria-label="Loading">
        <Skeleton className="h-6 w-40" />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      </div>
    );
  }

  if (clinic.isError || !clinic.data) {
    return (
      <div className="space-y-3">
        <Alert>We could not load the clinic details.</Alert>
        <Button variant="outline" size="sm" onClick={() => clinic.refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const nextOpenDay = openDays.find((d) => selectedDate && d.date > selectedDate)?.date;

  return (
    <div className="space-y-10">
      <Step number={1} title="Choose a service">
        <ServicePicker
          services={clinic.data.services}
          currency={clinic.data.currency}
          value={serviceId}
          onChange={(id) => {
            setServiceId(id);
            setStartsAt(undefined);
            setError(null);
          }}
        />
      </Step>

      <Step number={2} title="Pick a day" disabled={!serviceId}>
        <DayPicker
          timezone={timezone}
          hours={clinic.data.hours}
          value={selectedDate}
          onChange={pickDate}
        />
      </Step>

      <Step number={3} title="Pick a time" disabled={!serviceId}>
        {serviceId ? (
          <SlotPicker
            timezone={timezone}
            availability={availability.data}
            loading={availability.isFetching}
            error={availability.isError}
            value={startsAt}
            onChange={(value) => {
              setStartsAt(value);
              setError(null);
            }}
            onRetry={() => availability.refetch()}
            onNextDay={nextOpenDay ? () => pickDate(nextOpenDay) : undefined}
          />
        ) : (
          <p className="text-sm text-muted-foreground">Choose a service first to see free times.</p>
        )}
      </Step>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes for the clinic (optional)</Label>
        <Textarea
          id="notes"
          value={notes}
          maxLength={500}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="For example: first visit, allergies, or anything the doctor should know."
        />
      </div>

      <div className="sticky bottom-0 -mx-4 border-t border-sand bg-card/95 px-4 py-4 backdrop-blur-md sm:static sm:mx-0 sm:rounded-2xl sm:border sm:px-6 sm:py-5 sm:shadow-soft">
        {error && <Alert className="mb-3">{error}</Alert>}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm" aria-live="polite">
            {service && startsAt ? (
              <>
                <p className="font-medium">
                  {service.name} · {formatPrice(service.priceCents, clinic.data.currency)}
                </p>
                <p className="text-muted-foreground">
                  {formatLongDay(startsAt, timezone)} at {formatTime(startsAt, timezone)}
                </p>
              </>
            ) : (
              <p className="text-muted-foreground">Choose a service and a free time to continue.</p>
            )}
          </div>
          <Button
            size="lg"
            disabled={!service || !startsAt}
            loading={create.isPending}
            onClick={submit}
          >
            {create.isPending ? 'Booking…' : 'Confirm booking'}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Step({
  number,
  title,
  disabled,
  children,
}: {
  number: number;
  title: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section inert={disabled} className={disabled ? 'opacity-50' : undefined}>
      <h2 className="font-display mb-5 flex items-center gap-3 text-2xl text-forest-deep">
        <span className="grid size-7 place-items-center rounded-full bg-forest-soft font-sans text-xs font-semibold text-forest">
          {number}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}
