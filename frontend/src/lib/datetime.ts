import type { OpeningHours } from '@careslot/shared';

// All dates and times are shown in the clinic's time zone, not the browser's.

export function formatTime(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit' }).format(
    new Date(iso),
  );
}

export function formatDay(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(iso));
}

export function formatLongDay(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(iso));
}

export function dateParts(iso: string, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone, day: 'numeric', month: 'short' })
    .formatToParts(new Date(iso))
    .reduce<Record<string, string>>((acc, p) => ({ ...acc, [p.type]: p.value }), {});
  return { day: parts.day ?? '', month: parts.month ?? '' };
}

export function dateKey(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(date);
}

export interface DayOption {
  date: string;
  weekday: number;
  weekdayLabel: string;
  dayLabel: string;
  isToday: boolean;
}

export function nextDays(timeZone: string, count: number): DayOption[] {
  const today = dateKey(new Date(), timeZone);
  return Array.from({ length: count }, (_, i) => {
    const noon = new Date(`${today}T12:00:00Z`);
    noon.setUTCDate(noon.getUTCDate() + i);
    const date = noon.toISOString().slice(0, 10);
    return {
      date,
      weekday: noon.getUTCDay(),
      weekdayLabel:
        i === 0
          ? 'Today'
          : i === 1
            ? 'Tomorrow'
            : noon.toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' }),
      dayLabel: noon.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
      }),
      isToday: i === 0,
    };
  });
}

export function formatPrice(minorUnits: number, currency: string) {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(minorUnits / 100);
}

export function hourInZone(iso: string, timeZone: string) {
  return Number(
    new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', hourCycle: 'h23' }).format(
      new Date(iso),
    ),
  );
}

export function clinicClock(timeZone: string) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date());
}

// Today counts as closed once the clinic's closing time has passed
export function bookableDays(timeZone: string, hours: OpeningHours[], count: number) {
  const byWeekday = new Map(hours.map((h) => [h.weekday, h]));
  const now = clinicClock(timeZone);
  return nextDays(timeZone, count).map((day) => {
    const h = byWeekday.get(day.weekday);
    return { ...day, open: Boolean(h) && !(day.isToday && h && now >= h.closesAt) };
  });
}
