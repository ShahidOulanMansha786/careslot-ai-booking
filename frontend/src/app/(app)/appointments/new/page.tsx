'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { BookingForm } from '@/components/booking/booking-form';
import { useClinic } from '@/hooks/use-appointments';
import { formatLongDay, formatTime } from '@/lib/datetime';

export default function NewAppointmentPage() {
  const router = useRouter();
  const clinic = useClinic();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Book an appointment</h1>
        <p className="mt-1 text-muted-foreground">Times are shown in clinic time.</p>
      </div>

      <BookingForm
        onBooked={(a) => {
          const tz = clinic.data?.timezone ?? 'UTC';
          toast.success(
            `Booked: ${a.service.name} on ${formatLongDay(a.startsAt, tz)} at ${formatTime(a.startsAt, tz)}.`,
          );
          router.push('/dashboard');
        }}
      />
    </div>
  );
}
