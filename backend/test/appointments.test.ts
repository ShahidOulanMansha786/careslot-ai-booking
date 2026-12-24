import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { AUTH_COOKIE } from '@careslot/shared';

const SERVICE_ID = '00000000-0000-4000-8000-0000000000a1';
const APPT_ID = '00000000-0000-4000-8000-0000000000b1';
const service = {
  id: SERVICE_ID,
  name: 'General Checkup',
  description: null,
  durationMin: 30,
  priceCents: 250000,
};

const catalog = {
  findActiveService: vi.fn(),
  fitsOpeningHours: vi.fn(),
  listOpeningHours: vi.fn(),
  listServices: vi.fn(),
  findFreeSlots: vi.fn(),
};
const appointments = {
  insertAppointment: vi.fn(),
  findAppointment: vi.fn(),
  listAppointments: vi.fn(),
  updateTimes: vi.fn(),
  markCancelled: vi.fn(),
  chatSessionBelongsTo: vi.fn(),
};
vi.mock('../src/modules/catalog/catalog.repository', () => catalog);
vi.mock('../src/modules/appointments/appointment.repository', () => appointments);
vi.mock('../src/modules/businesses/business.repository', () => ({
  findBusinessById: vi.fn(async () => ({
    id: 'b1',
    name: 'Clinic',
    slug: 'c',
    timezone: 'Asia/Karachi',
    currency: 'PKR',
  })),
  findBusinessBySlug: vi.fn(),
}));
vi.mock('../src/db/pool', () => ({ pingDb: vi.fn(), pool: {} }));

const { createApp } = await import('../src/app');
const { signSession } = await import('../src/lib/session');
const app = createApp();
const cookie = `${AUTH_COOKIE}=${await signSession({ userId: 'u1', businessId: 'b1', role: 'patient' })}`;

const inDays = (days: number, hourUtc = 6) => {
  const d = new Date(Date.now() + days * 86_400_000);
  d.setUTCHours(hourUtc, 0, 0, 0);
  return d.toISOString();
};
const appointment = (startsAt: string) => ({
  id: APPT_ID,
  service: { id: SERVICE_ID, name: 'General Checkup', durationMin: 30, priceCents: 250000 },
  startsAt,
  endsAt: startsAt,
  status: 'confirmed',
  source: 'form',
  notes: null,
  createdAt: startsAt,
});

beforeEach(() => {
  vi.clearAllMocks();
  catalog.findActiveService.mockResolvedValue(service);
  catalog.fitsOpeningHours.mockResolvedValue(true);
});

describe('POST /api/v1/appointments', () => {
  const post = (body: object) =>
    request(app).post('/api/v1/appointments').set('Cookie', cookie).send(body);

  it('requires a session', async () => {
    const res = await request(app).post('/api/v1/appointments').send({});
    expect(res.status).toBe(401);
  });

  it('books a free slot and stores the end time from the service length', async () => {
    const startsAt = inDays(3);
    appointments.insertAppointment.mockImplementation(async (input) => appointment(input.startsAt));

    const res = await post({ serviceId: SERVICE_ID, startsAt, notes: 'first visit' });

    expect(res.status).toBe(201);
    const saved = appointments.insertAppointment.mock.calls[0]![0];
    expect(saved).toMatchObject({
      businessId: 'b1',
      userId: 'u1',
      source: 'form',
      notes: 'first visit',
    });
    expect(Date.parse(saved.endsAt) - Date.parse(saved.startsAt)).toBe(30 * 60_000);
  });

  it('turns the database overlap error into 409 SLOT_TAKEN', async () => {
    appointments.insertAppointment.mockRejectedValue(
      Object.assign(new Error('overlap'), { code: '23P01' }),
    );
    const res = await post({ serviceId: SERVICE_ID, startsAt: inDays(3) });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('SLOT_TAKEN');
  });

  it.each([
    ['a past time', () => inDays(-1), 'SLOT_IN_PAST'],
    ['a time too far ahead', () => inDays(90), 'SLOT_TOO_FAR'],
  ])('rejects %s', async (_label, startsAt, code) => {
    const res = await post({ serviceId: SERVICE_ID, startsAt: startsAt() });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe(code);
    expect(appointments.insertAppointment).not.toHaveBeenCalled();
  });

  it('rejects a time outside opening hours', async () => {
    catalog.fitsOpeningHours.mockResolvedValue(false);
    const res = await post({ serviceId: SERVICE_ID, startsAt: inDays(3) });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('OUTSIDE_HOURS');
  });

  it('rejects an unknown or inactive service', async () => {
    catalog.findActiveService.mockResolvedValue(null);
    const res = await post({ serviceId: SERVICE_ID, startsAt: inDays(3) });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('INVALID_SERVICE');
  });

  it('rejects a chat session that belongs to someone else', async () => {
    appointments.chatSessionBelongsTo.mockResolvedValue(false);
    const res = await post({
      serviceId: SERVICE_ID,
      startsAt: inDays(3),
      source: 'chat',
      chatSessionId: '00000000-0000-4000-8000-0000000000c1',
    });
    expect(res.status).toBe(404);
  });

  it('returns field errors for bad input', async () => {
    const res = await post({ serviceId: 'nope', startsAt: 'tomorrow' });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.error.details)).toEqual(
      expect.arrayContaining(['serviceId', 'startsAt']),
    );
  });
});

describe('managing appointments', () => {
  it('returns 404 for an appointment the user does not own', async () => {
    appointments.findAppointment.mockResolvedValue(null);
    const res = await request(app).get(`/api/v1/appointments/${APPT_ID}`).set('Cookie', cookie);
    expect(res.status).toBe(404);
    expect(appointments.findAppointment).toHaveBeenCalledWith(
      { businessId: 'b1', userId: 'u1' },
      APPT_ID,
    );
  });

  it('returns 409 when the appointment can no longer be cancelled', async () => {
    appointments.findAppointment.mockResolvedValue(appointment(inDays(-2)));
    appointments.markCancelled.mockResolvedValue(false);
    const res = await request(app)
      .post(`/api/v1/appointments/${APPT_ID}/cancel`)
      .set('Cookie', cookie);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('NOT_CANCELLABLE');
  });

  it('pages through the list with a cursor', async () => {
    const rows = [appointment(inDays(1)), appointment(inDays(2)), appointment(inDays(3))];
    appointments.listAppointments.mockResolvedValue(rows);

    const res = await request(app).get('/api/v1/appointments?limit=2').set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(2);
    expect(res.body.nextCursor).toEqual(expect.any(String));
    expect(appointments.listAppointments.mock.calls[0]![1]).toMatchObject({
      scope: 'upcoming',
      limit: 3,
    });
  });

  it('rejects a broken cursor', async () => {
    const res = await request(app).get('/api/v1/appointments?cursor=garbage').set('Cookie', cookie);
    expect(res.status).toBe(400);
  });
});

describe('GET /api/v1/availability', () => {
  it('reports closed days without querying slots', async () => {
    catalog.listOpeningHours.mockResolvedValue([
      { weekday: 1, opensAt: '09:00', closesAt: '17:00' },
    ]);
    const sunday = new Date(Date.now() + 7 * 86_400_000);
    sunday.setUTCDate(sunday.getUTCDate() - sunday.getUTCDay());
    const date = sunday.toISOString().slice(0, 10);

    const res = await request(app)
      .get(`/api/v1/availability?serviceId=${SERVICE_ID}&date=${date}`)
      .set('Cookie', cookie);

    expect(res.body).toEqual({ date, closed: true, slots: [] });
    expect(catalog.findFreeSlots).not.toHaveBeenCalled();
  });
});
