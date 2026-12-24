import { afterEach, describe, expect, it, vi } from 'vitest';
import { clinic, MONDAY_8AM, TZ } from '@/test/fixtures';
import { bookableDays, formatPrice, formatTime, hourInZone } from './datetime';

afterEach(() => vi.useRealTimers());

describe('clinic time helpers', () => {
  it('shows times in Pakistan time, not the browser zone', () => {
    expect(formatTime('2026-12-28T04:00:00Z', TZ)).toMatch(/^9:00\sAM$/);
    expect(hourInZone('2026-12-28T09:00:00Z', TZ)).toBe(14);
  });

  it('formats prices from paisa to rupees', () => {
    expect(formatPrice(150000, 'PKR')).toMatch(/Rs\s?1,500/);
  });

  it('marks Sunday as closed', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(MONDAY_8AM);
    const days = bookableDays(TZ, clinic.hours, 7);
    expect(days[0]).toMatchObject({ date: '2026-12-28', weekdayLabel: 'Today', open: true });
    expect(days.find((d) => d.weekday === 0)?.open).toBe(false);
  });

  it('marks today as closed once the clinic has closed', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-26T10:00:00Z')); // Saturday 3 PM, closes at 2 PM
    const [today, tomorrow, monday] = bookableDays(TZ, clinic.hours, 3);
    expect(today.open).toBe(false);
    expect(tomorrow.open).toBe(false); // Sunday
    expect(monday.open).toBe(true);
  });
});
