'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { BookingForm, type BookingDraft } from '@/components/booking/booking-form';
import { useClinic } from '@/hooks/use-appointments';
import { dateKey, formatLongDay, formatTime } from '@/lib/datetime';

export default function NewAppointmentPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 text-sm text-pencil hover:text-letterhead"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back
        </Link>
        <h1 className="font-letterhead mt-4 text-4xl text-letterhead-deep sm:text-5xl">
          Book a visit
        </h1>
        <p className="mt-2 text-pencil">
          Pick a service and a free time. Times are in Pakistan time.
        </p>
      </div>
      <Suspense>
        <PrefilledForm />
      </Suspense>
    </div>
  );
}

// A free time tapped on the public page arrives in the URL and is picked already
function PrefilledForm() {
  const router = useRouter();
  const params = useSearchParams();
  const clinic = useClinic();
  const tz = clinic.data?.timezone;
  const startsAt = params.get('startsAt') ?? undefined;
  const validStart = startsAt && !Number.isNaN(Date.parse(startsAt)) ? startsAt : undefined;

  if (validStart && !tz) return null;

  const initial: BookingDraft = {
    serviceId: params.get('serviceId') ?? undefined,
    startsAt: validStart,
    date: validStart && tz ? dateKey(new Date(validStart), tz) : undefined,
  };

  return (
    <BookingForm
      initial={initial}
      onBooked={(a) => {
        const zone = tz ?? 'UTC';
        toast.success(
          `Booked: ${a.service.name} on ${formatLongDay(a.startsAt, zone)} at ${formatTime(a.startsAt, zone)}.`,
        );
        router.push('/dashboard');
      }}
    />
  );
}
