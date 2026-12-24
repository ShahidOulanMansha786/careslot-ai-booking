'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useNextSlots, usePublicClinic } from '@/hooks/use-public';
import { useSession } from '@/hooks/use-session';
import { formatLongDay, formatTime } from '@/lib/datetime';
import { cn } from '@/lib/utils';

// Real next free times from the clinic's diary, as identical tear-off slips.
// Choosing a service in the key reloads the slips that service can actually take.
export function NextSlips() {
  const router = useRouter();
  const { data: session } = useSession();
  const clinic = usePublicClinic();
  const [serviceId, setServiceId] = useState<string>();
  const slots = useNextSlots(serviceId);
  const timezone = clinic.data?.timezone ?? 'Asia/Karachi';
  const activeId = serviceId ?? slots.data?.serviceId;
  const service = clinic.data?.services.find((s) => s.id === activeId);

  const pick = (startsAt: string) => {
    if (!activeId) return;
    const next = `/appointments/new?serviceId=${activeId}&startsAt=${encodeURIComponent(startsAt)}`;
    router.push(session ? next : `/signup?next=${encodeURIComponent(next)}`);
  };

  return (
    <section aria-labelledby="next-free">
      <div className="flex h-8 items-center justify-between gap-x-4">
        <h2 id="next-free" className="truncate text-sm font-medium text-letterhead">
          Next free times
          {slots.data?.date && (
            <span className="text-pencil">
              {' '}
              · {formatLongDay(`${slots.data.date}T12:00:00Z`, 'UTC')}
            </span>
          )}
        </h2>
        <span className="shrink-0 text-xs text-pencil">Pakistan time</span>
      </div>

      <div role="radiogroup" aria-label="Service" className="mb-8 flex flex-wrap gap-x-1.5">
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
                'my-0.5 h-7 rounded-full border px-3 text-xs font-medium transition-colors',
                active
                  ? 'border-letterhead bg-letterhead text-primary-foreground'
                  : 'border-[color:var(--rule-strong)] bg-white text-letterhead hover:border-letterhead',
              )}
            >
              {s.name}
            </button>
          );
        })}
      </div>

      <div
        className={cn(
          'grid grid-cols-3 gap-x-2 gap-y-8 transition-opacity sm:grid-cols-4',
          slots.isFetching && 'opacity-60',
        )}
        aria-busy={slots.isFetching}
      >
        {slots.isPending &&
          Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="slip h-16 animate-pulse bg-muted" aria-hidden />
          ))}
        {slots.data?.slots.map((slot) => (
          <button
            key={slot.startsAt}
            type="button"
            onClick={() => pick(slot.startsAt)}
            className="slip group flex h-16 flex-col items-center justify-center rounded-sm transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-solid hover:border-stamp hover:shadow-[0_10px_20px_-12px_rgb(91_63_168/0.55)] focus-visible:border-solid focus-visible:border-stamp"
          >
            <span className="text-lg font-semibold text-letterhead group-hover:text-stamp">
              {formatTime(slot.startsAt, timezone)}
            </span>
            <span className="text-[0.68rem] text-pencil">{service?.durationMin} min</span>
          </button>
        ))}
      </div>
      {slots.data && slots.data.slots.length === 0 && (
        <p className="text-sm text-pencil">
          No free times this week for this service. Try another one.
        </p>
      )}
      {slots.isError && (
        <p className="text-sm text-pencil">
          Free times could not load. You can still write your request above.
        </p>
      )}
    </section>
  );
}
