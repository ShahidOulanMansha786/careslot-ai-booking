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
              'flex w-18 shrink-0 snap-start flex-col items-center rounded-lg border bg-card px-2 py-2.5 text-sm transition-colors hover:border-primary/50',
              selected && 'border-primary bg-primary text-primary-foreground hover:border-primary',
              closed && 'cursor-not-allowed opacity-45 hover:border-border',
            )}
          >
            <span
              className={cn(
                'text-xs',
                selected ? 'text-primary-foreground/85' : 'text-muted-foreground',
              )}
            >
              {d.weekdayLabel}
            </span>
            <span className="mt-0.5 font-medium">{d.dayLabel}</span>
            {closed && <span className="mt-0.5 text-[10px] uppercase tracking-wide">Closed</span>}
          </button>
        );
      })}
    </div>
  );
}
