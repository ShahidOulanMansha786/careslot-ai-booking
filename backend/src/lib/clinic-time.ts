import type { OpeningHours } from '@careslot/shared';

// Server-side date helpers that always work in the clinic's time zone.

function parts(date: Date, timeZone: string) {
  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    weekday: 'long',
  })
    .formatToParts(date)
    .reduce<Record<string, string>>((acc, x) => ({ ...acc, [x.type]: x.value }), {});
  return p;
}

export function clinicNow(timeZone: string, at = new Date()) {
  const p = parts(at, timeZone);
  return {
    date: `${p.year}-${p.month}-${p.day}`,
    time: `${p.hour}:${p.minute}`,
    weekday: p.weekday!,
  };
}

export function addDays(date: string, days: number) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function weekdayOf(date: string) {
  return new Date(`${date}T12:00:00Z`).getUTCDay();
}

export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

export function formatTimeLabel(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit' }).format(
    new Date(iso),
  );
}

export function formatClock(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(Date.UTC(2000, 0, 1, h, m));
  return formatTimeLabel(d.toISOString(), 'UTC');
}

// "today", "tomorrow", or "Tuesday 29 Dec"
export function dayLabel(date: string, today: string) {
  const diff = daysBetween(today, date);
  if (diff === 0) return 'today';
  if (diff === 1) return 'tomorrow';
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function describeHours(hours: OpeningHours[]) {
  return DAY_NAMES.map((name, weekday) => {
    const h = hours.find((x) => x.weekday === weekday);
    return h ? `${name} ${h.opensAt}-${h.closesAt}` : `${name} closed`;
  }).join(', ');
}

export function nextOpenDays(
  hours: OpeningHours[],
  timeZone: string,
  count: number,
  after?: string,
): string[] {
  const now = clinicNow(timeZone);
  const open = new Map(hours.map((h) => [h.weekday, h]));
  const result: string[] = [];
  let date = after ? addDays(after, 1) : now.date;
  for (let i = 0; i < 30 && result.length < count; i++, date = addDays(date, 1)) {
    const h = open.get(weekdayOf(date));
    if (!h) continue;
    if (date === now.date && now.time >= h.closesAt) continue;
    result.push(date);
  }
  return result;
}
