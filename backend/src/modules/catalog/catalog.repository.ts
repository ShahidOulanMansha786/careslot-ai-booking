import type { OpeningHours, Service, Slot } from '@careslot/shared';
import { pool } from '../../db/pool';

const SERVICE_COLUMNS = `id, name, description, duration_min AS "durationMin", price_cents AS "priceCents"`;

export async function listServices(businessId: string): Promise<Service[]> {
  const { rows } = await pool.query<Service>(
    `SELECT ${SERVICE_COLUMNS} FROM services
     WHERE business_id = $1 AND is_active ORDER BY name`,
    [businessId],
  );
  return rows;
}

export async function findActiveService(businessId: string, id: string): Promise<Service | null> {
  const { rows } = await pool.query<Service>(
    `SELECT ${SERVICE_COLUMNS} FROM services WHERE business_id = $1 AND id = $2 AND is_active`,
    [businessId, id],
  );
  return rows[0] ?? null;
}

export async function listOpeningHours(businessId: string): Promise<OpeningHours[]> {
  const { rows } = await pool.query<OpeningHours>(
    `SELECT weekday, to_char(opens_at, 'HH24:MI') AS "opensAt", to_char(closes_at, 'HH24:MI') AS "closesAt"
     FROM business_hours WHERE business_id = $1 ORDER BY weekday`,
    [businessId],
  );
  return rows;
}

// Free start times on one clinic-local day: opening hours in fixed steps,
// minus anything that overlaps an active booking, minus times already passed.
export async function findFreeSlots(params: {
  businessId: string;
  timezone: string;
  date: string;
  durationMin: number;
  stepMin: number;
  excludeAppointmentId?: string;
}): Promise<Slot[]> {
  const { rows } = await pool.query<Slot>(
    `SELECT local_start AT TIME ZONE $2 AS "startsAt", to_char(local_start, 'HH24:MI') AS time
     FROM business_hours h,
          generate_series(
            $3::date + h.opens_at,
            $3::date + h.closes_at - make_interval(mins => $4),
            make_interval(mins => $5)
          ) AS local_start
     WHERE h.business_id = $1
       AND h.weekday = extract(dow FROM $3::date)
       AND local_start AT TIME ZONE $2 > now()
       AND NOT EXISTS (
         SELECT 1 FROM appointments a
         WHERE a.business_id = $1
           AND a.status IN ('pending', 'confirmed')
           AND ($6::uuid IS NULL OR a.id <> $6)
           AND tstzrange(a.starts_at, a.ends_at, '[)') &&
               tstzrange(local_start AT TIME ZONE $2,
                         (local_start + make_interval(mins => $4)) AT TIME ZONE $2, '[)')
       )
     ORDER BY local_start`,
    [
      params.businessId,
      params.timezone,
      params.date,
      params.durationMin,
      params.stepMin,
      params.excludeAppointmentId ?? null,
    ],
  );
  return rows;
}

// True when the whole visit fits inside opening hours on one day and starts on a slot boundary.
export async function fitsOpeningHours(params: {
  businessId: string;
  timezone: string;
  startsAt: string;
  durationMin: number;
  stepMin: number;
}): Promise<boolean> {
  const { rows } = await pool.query<{ ok: boolean }>(
    `WITH t AS (
       SELECT $2::timestamptz AT TIME ZONE $3 AS local_start,
              ($2::timestamptz + make_interval(mins => $4)) AT TIME ZONE $3 AS local_end
     )
     SELECT EXISTS (
       SELECT 1 FROM business_hours h, t
       WHERE h.business_id = $1
         AND h.weekday = extract(dow FROM t.local_start)
         AND t.local_start::time >= h.opens_at
         AND t.local_end::time <= h.closes_at
         AND t.local_end::date = t.local_start::date
         AND extract(epoch FROM t.local_start::time)::int % ($5 * 60) = 0
     ) AS ok`,
    [params.businessId, params.startsAt, params.timezone, params.durationMin, params.stepMin],
  );
  return rows[0]?.ok ?? false;
}
