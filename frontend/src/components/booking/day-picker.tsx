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
              'slip flex h-16 w-18 shrink-0 snap-start flex-col items-center justify-center rounded-sm px-2 text-sm text-letterhead transition-[border-color,background-color] duration-200 hover:border-solid hover:border-stamp',
              selected && 'border-solid border-stamp bg-stamp-soft text-stamp',
              closed &&
                'cursor-not-allowed opacity-45 hover:border-dashed hover:border-[color:var(--rule-strong)]',
            )}
          >
            <span className={cn('text-xs', selected ? 'text-stamp' : 'text-muted-foreground')}>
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
