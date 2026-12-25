'use client';

import type { OpeningHours } from '@careslot/shared';
import { bookableDays } from '@/lib/datetime';
import { cn } from '@/lib/utils';

interface DayPickerProps {
  timezone: string;
  hours: OpeningHours[];
  value?: string;
  onChange: (date: string) => void;
  days?: number;
}

export function DayPicker({ timezone, hours, value, onChange, days = 14 }: DayPickerProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Day"
      className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]"
    >
      {bookableDays(timezone, hours, days).map((d) => {
        const closed = !d.open;
        const selected = d.date === value;
        return (
          <button
            key={d.date}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={closed}
            onClick={() => onChange(d.date)}
            className={cn(
              'flex h-18 w-19 shrink-0 snap-start flex-col items-center justify-center rounded-2xl border border-sand bg-card px-2 text-sm text-forest-deep transition-[border-color,background-color,color] duration-200 hover:border-forest/40',
              selected && 'border-forest bg-forest text-primary-foreground hover:border-forest',
              closed && 'cursor-not-allowed bg-transparent opacity-50 hover:border-sand',
            )}
          >
            <span className={cn('text-xs', selected ? 'text-primary-foreground/80' : 'text-stone')}>
              {d.weekdayLabel}
            </span>
            <span className="mt-0.5 font-medium tabular-nums">{d.dayLabel}</span>
            {closed && <span className="mt-0.5 text-[11px]">Closed</span>}
          </button>
        );
      })}
    </div>
  );
}
