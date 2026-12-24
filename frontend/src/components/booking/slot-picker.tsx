'use client';

import { CalendarX2 } from 'lucide-react';
import type { Availability } from '@careslot/shared';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatTime, hourInZone } from '@/lib/datetime';
import { cn } from '@/lib/utils';

interface SlotPickerProps {
  timezone: string;
  availability?: Availability;
  loading: boolean;
  error: boolean;
  value?: string;
  onChange: (startsAt: string) => void;
  onRetry: () => void;
  onNextDay?: () => void;
}

const PERIODS = [
  { label: 'Morning', test: (h: number) => h < 12 },
  { label: 'Afternoon', test: (h: number) => h >= 12 && h < 17 },
  { label: 'Evening', test: (h: number) => h >= 17 },
];

export function SlotPicker(props: SlotPickerProps) {
  const { timezone, availability, loading, error, value, onChange, onRetry, onNextDay } = props;

  if (error) {
    return (
      <div className="space-y-3">
        <Alert>We could not load free times.</Alert>
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  if (loading && !availability) {
    return (
      <div
        className="grid grid-cols-3 gap-2 sm:grid-cols-4"
        role="status"
        aria-label="Loading free times"
      >
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-10" />
        ))}
      </div>
    );
  }

  if (!availability || availability.slots.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed px-4 py-8 text-center">
        <CalendarX2 className="size-6 text-muted-foreground" aria-hidden />
        <p className="text-sm text-muted-foreground">
          {availability?.closed
            ? 'The clinic is closed on this day.'
            : 'No free times left on this day.'}
        </p>
        {onNextDay && (
          <Button variant="outline" size="sm" onClick={onNextDay}>
            Try the next day
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn('space-y-4 transition-opacity', loading && 'opacity-60')}
      aria-busy={loading}
    >
      {PERIODS.map(({ label, test }) => {
        const slots = availability.slots.filter((s) => test(hourInZone(s.startsAt, timezone)));
        if (slots.length === 0) return null;
        return (
          <fieldset key={label}>
            <legend className="mb-2 text-xs font-semibold tracking-[0.14em] text-pencil uppercase">
              {label}
            </legend>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {slots.map((slot) => {
                const selected = slot.startsAt === value;
                return (
                  <button
                    key={slot.startsAt}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onChange(slot.startsAt)}
                    className={cn(
                      'slip h-11 rounded-sm text-sm font-semibold text-letterhead transition-[transform,border-color,background-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-solid hover:border-stamp hover:text-stamp',
                      selected && 'border-solid border-stamp bg-stamp-soft text-stamp',
                    )}
                  >
                    {formatTime(slot.startsAt, timezone)}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
