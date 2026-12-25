'use client';

import Link from 'next/link';
import { CalendarDays } from 'lucide-react';
import type { AppointmentScope } from '@careslot/shared';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppointments, useClinic } from '@/hooks/use-appointments';
import { AppointmentCard } from './appointment-card';

const EMPTY: Record<AppointmentScope, string> = {
  upcoming: 'No upcoming appointments.',
  past: 'No past visits yet.',
  cancelled: 'No cancelled appointments.',
};

export function AppointmentList({
  scope,
  limit = 10,
  highlightFirst,
  showMore = true,
}: {
  scope: AppointmentScope;
  limit?: number;
  highlightFirst?: boolean;
  showMore?: boolean;
}) {
  const clinic = useClinic();
  const query = useAppointments(scope, limit);
  const items = query.data?.pages.flatMap((p) => p.items) ?? [];

  if (query.isPending || clinic.isPending) {
    return (
      <div className="space-y-3" role="status" aria-label="Loading appointments">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
    );
  }

  if (query.isError || clinic.isError) {
    return (
      <div className="space-y-3">
        <Alert>We could not load your appointments.</Alert>
        <Button variant="outline" size="sm" onClick={() => query.refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="grid place-items-center rounded-3xl border border-dashed border-sand-strong bg-card px-6 py-14 text-center">
        <span className="grid size-11 place-items-center rounded-full bg-primary-soft text-primary">
          <CalendarDays className="size-5" aria-hidden />
        </span>
        <p className="mt-4 font-medium text-forest-deep">{EMPTY[scope]}</p>
        {scope === 'upcoming' && (
          <Button asChild className="mt-4" size="sm">
            <Link href="/appointments/new">Book an appointment</Link>
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <ul className="space-y-3">
        {items.map((a, i) => (
          <li key={a.id}>
            <AppointmentCard
              appointment={a}
              timezone={clinic.data!.timezone}
              highlight={highlightFirst && i === 0}
            />
          </li>
        ))}
      </ul>
      {showMore && query.hasNextPage && (
        <Button
          variant="outline"
          className="w-full"
          onClick={() => query.fetchNextPage()}
          loading={query.isFetchingNextPage}
        >
          Load more
        </Button>
      )}
    </div>
  );
}
