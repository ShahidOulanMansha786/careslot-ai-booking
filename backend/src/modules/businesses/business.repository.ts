import type { PublicBusiness } from '@careslot/shared';
import { pool } from '../../db/pool';

const COLUMNS = 'id, name, slug, timezone, currency';

export async function findBusinessBySlug(slug: string): Promise<PublicBusiness | null> {
  const { rows } = await pool.query<PublicBusiness>(
    `SELECT ${COLUMNS} FROM businesses WHERE slug = $1`,
    [slug],
  );
  return rows[0] ?? null;
}

export async function findBusinessById(id: string): Promise<PublicBusiness | null> {
  const { rows } = await pool.query<PublicBusiness>(
    `SELECT ${COLUMNS} FROM businesses WHERE id = $1`,
    [id],
  );
  return rows[0] ?? null;
}
