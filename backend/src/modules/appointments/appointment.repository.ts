import type { Appointment, AppointmentScope, AppointmentSource } from '@careslot/shared';
import { pool } from '../../db/pool';

const SELECT = `
  SELECT a.id,
         a.starts_at AS "startsAt",
         a.ends_at AS "endsAt",
         CASE WHEN a.status = 'confirmed' AND a.ends_at < now() THEN 'completed' ELSE a.status END AS status,
         a.source,
         a.notes,
         a.created_at AS "createdAt",
         json_build_object('id', s.id, 'name', s.name,
                           'durationMin', s.duration_min, 'priceCents', s.price_cents) AS service
  FROM appointments a
  JOIN services s ON s.id = a.service_id`;

interface Owner {
  businessId: string;
  userId: string;
}

export async function insertAppointment(
  input: Owner & {
    serviceId: string;
    startsAt: string;
    endsAt: string;
    source: AppointmentSource;
    notes?: string;
    chatSessionId?: string;
  },
): Promise<Appointment> {
  const { rows } = await pool.query<{ id: string }>(
    `INSERT INTO appointments
       (business_id, user_id, service_id, starts_at, ends_at, status, source, notes, chat_session_id)
     VALUES ($1, $2, $3, $4, $5, 'confirmed', $6, $7, $8)
     RETURNING id`,
    [
      input.businessId,
      input.userId,
      input.serviceId,
      input.startsAt,
      input.endsAt,
      input.source,
      input.notes || null,
      input.chatSessionId ?? null,
    ],
  );
  return (await findAppointment(input, rows[0]!.id))!;
}

export async function findAppointment(owner: Owner, id: string): Promise<Appointment | null> {
  const { rows } = await pool.query<Appointment>(
    `${SELECT} WHERE a.business_id = $1 AND a.user_id = $2 AND a.id = $3`,
    [owner.businessId, owner.userId, id],
  );
  return rows[0] ?? null;
}

const SCOPES: Record<AppointmentScope, { where: string; order: 'ASC' | 'DESC' }> = {
  upcoming: { where: `a.status IN ('pending', 'confirmed') AND a.ends_at >= now()`, order: 'ASC' },
  past: { where: `a.status IN ('confirmed', 'completed') AND a.ends_at < now()`, order: 'DESC' },
  cancelled: { where: `a.status = 'cancelled'`, order: 'DESC' },
};

// Keyset pagination on (starts_at, id): stable and fast even with many rows
export async function listAppointments(
  owner: Owner,
  opts: { scope: AppointmentScope; limit: number; after?: { startsAt: string; id: string } },
): Promise<Appointment[]> {
  const { where, order } = SCOPES[opts.scope];
  const cmp = order === 'ASC' ? '>' : '<';
  const params: unknown[] = [owner.businessId, owner.userId, opts.limit];
  let cursorSql = '';
  if (opts.after) {
    params.push(opts.after.startsAt, opts.after.id);
    cursorSql = `AND (a.starts_at, a.id) ${cmp} ($4::timestamptz, $5::uuid)`;
  }
  const { rows } = await pool.query<Appointment>(
    `${SELECT}
     WHERE a.business_id = $1 AND a.user_id = $2 AND ${where} ${cursorSql}
     ORDER BY a.starts_at ${order}, a.id ${order}
     LIMIT $3`,
    params,
  );
  return rows;
}

export async function updateTimes(owner: Owner, id: string, startsAt: string, endsAt: string) {
  await pool.query(
    `UPDATE appointments SET starts_at = $4, ends_at = $5
     WHERE business_id = $1 AND user_id = $2 AND id = $3`,
    [owner.businessId, owner.userId, id, startsAt, endsAt],
  );
}

export async function markCancelled(owner: Owner, id: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    `UPDATE appointments SET status = 'cancelled', cancelled_at = now()
     WHERE business_id = $1 AND user_id = $2 AND id = $3
       AND status IN ('pending', 'confirmed') AND starts_at > now()`,
    [owner.businessId, owner.userId, id],
  );
  return rowCount === 1;
}

export async function chatSessionBelongsTo(owner: Owner, sessionId: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    `SELECT 1 FROM chat_sessions WHERE business_id = $1 AND user_id = $2 AND id = $3`,
    [owner.businessId, owner.userId, sessionId],
  );
  return rowCount === 1;
}
