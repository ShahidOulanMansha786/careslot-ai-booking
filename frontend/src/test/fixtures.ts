import type { Availability, ClinicInfo, Slot } from '@careslot/shared';

export const TZ = 'Asia/Karachi';

// Monday 28 Dec 2026, 8:00 AM in Pakistan (UTC+5)
export const MONDAY_8AM = new Date('2026-12-28T03:00:00Z');

export const clinic: ClinicInfo = {
  timezone: TZ,
  currency: 'PKR',
  hours: [1, 2, 3, 4, 5]
    .map((weekday) => ({ weekday, opensAt: '09:00', closesAt: '17:00' }))
    .concat({ weekday: 6, opensAt: '10:00', closesAt: '14:00' }),
  services: [
    {
      id: 'svc-consult',
      name: 'Consultation',
      description: null,
      durationMin: 20,
      priceCents: 150000,
    },
    {
      id: 'svc-dental',
      name: 'Dental Cleaning',
      description: null,
      durationMin: 45,
      priceCents: 400000,
    },
  ],
};

// Times are written in Pakistan time and stored in UTC
export function slot(pkt: string, date = '2026-12-28'): Slot {
  const [h, m] = pkt.split(':').map(Number);
  const startsAt = new Date(Date.UTC(2026, 11, Number(date.slice(8)), h - 5, m)).toISOString();
  return { startsAt, time: pkt };
}

export const mondaySlots: Availability = {
  date: '2026-12-28',
  closed: false,
  slots: [slot('09:00'), slot('09:20'), slot('14:00')],
};
