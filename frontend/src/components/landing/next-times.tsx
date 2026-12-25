'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useNextSlots, usePublicClinic } from '@/hooks/use-public';
import { useSession } from '@/hooks/use-session';
import { formatLongDay, formatTime } from '@/lib/datetime';
import { cn } from '@/lib/utils';

// Real next free times from the clinic's diary. Choosing a service reloads the times it can take.
export function NextTimes() {
  const router = useRouter();
  const { data: session } = useSession();
  const clinic = usePublicClinic();
  const [serviceId, setServiceId] = useState<string>();
  const slots = useNextSlots(serviceId);
  const timezone = clinic.data?.timezone ?? 'Asia/Karachi';
  const activeId = serviceId ?? slots.data?.serviceId;

  const pick = (startsAt: string) => {
    if (!activeId) return;
    const next = `/appointments/new?serviceId=${activeId}&startsAt=${encodeURIComponent(startsAt)}`;
    router.push(session ? next : `/signup?next=${encodeURIComponent(next)}`);
  };

  return (
    <section aria-labelledby="next-free" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="next-free" className="text-sm font-medium text-forest-deep">
          Next free times
          {slots.data?.date && (
            <span className="font-normal text-stone">
              {' '}
              · {formatLongDay(`${slots.data.date}T12:00:00Z`, 'UTC')}
            </span>
          )}
        </h2>
        <span className="text-xs text-stone">Pakistan time</span>
      </div>

      <div role="radiogroup" aria-label="Service" className="flex flex-wrap gap-1.5">
        {clinic.data?.services.map((s) => {
          const active = s.id === activeId;
          return (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setServiceId(s.id)}
              className={cn(
                'h-8 rounded-full px-3.5 text-xs font-medium transition-colors',
                active
                  ? 'bg-forest-deep text-primary-foreground'
                  : 'bg-linen text-forest-deep hover:bg-sand',
              )}
            >
              {s.name}
            </button>
          );
        })}
      </div>

      <div
        role="group"
        aria-label="Free times"
        aria-busy={slots.isFetching}
        className={cn('flex flex-wrap gap-2 transition-opacity', slots.isFetching && 'opacity-60')}
      >
        {slots.isPending &&
          Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="h-11 w-24 animate-pulse rounded-full bg-linen" aria-hidden />
          ))}
        {slots.data?.slots.map((slot) => (
          <button
            key={slot.startsAt}
            type="button"
            onClick={() => pick(slot.startsAt)}
            className="h-11 rounded-full border border-sand-strong bg-card px-5 text-sm font-medium text-forest-deep tabular-nums transition-[background-color,border-color,color,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-forest hover:bg-forest hover:text-primary-foreground"
          >
            {formatTime(slot.startsAt, timezone)}
          </button>
        ))}
      </div>
      {slots.data && slots.data.slots.length === 0 && (
        <p className="text-sm text-stone">
          No free times this week for this service. Try another one.
        </p>
      )}
      {slots.isError && (
        <p className="text-sm text-stone">
          Free times could not load. You can still write your request above.
        </p>
      )}
    </section>
  );
}
