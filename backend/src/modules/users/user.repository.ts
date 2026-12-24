import type { PublicUser } from '@careslot/shared';
import { pool } from '../../db/pool';

export interface UserWithPassword extends PublicUser {
  passwordHash: string;
}

const PUBLIC_COLUMNS = 'id, email, full_name AS "fullName", phone, role';

export async function createUser(input: {
  businessId: string;
  email: string;
  passwordHash: string;
  fullName: string;
  phone?: string;
}): Promise<PublicUser> {
  const { rows } = await pool.query<PublicUser>(
    `INSERT INTO users (business_id, email, password_hash, full_name, phone)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${PUBLIC_COLUMNS}`,
    [input.businessId, input.email, input.passwordHash, input.fullName, input.phone ?? null],
  );
  return rows[0]!;
}

export async function findUserByEmail(
  businessId: string,
  email: string,
): Promise<UserWithPassword | null> {
  const { rows } = await pool.query<UserWithPassword>(
    `SELECT ${PUBLIC_COLUMNS}, password_hash AS "passwordHash"
     FROM users WHERE business_id = $1 AND email = $2`,
    [businessId, email],
  );
  return rows[0] ?? null;
}

export async function findUserById(businessId: string, id: string): Promise<PublicUser | null> {
  const { rows } = await pool.query<PublicUser>(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE business_id = $1 AND id = $2`,
    [businessId, id],
  );
  return rows[0] ?? null;
}
