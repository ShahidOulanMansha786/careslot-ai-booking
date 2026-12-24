import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { env } from '../config/env';
import { pool } from './pool';

const DB_DIR = resolve(env.DB_DIR);
const MIGRATION_LOCK_ID = 727274;

async function sqlFiles(dir: string) {
  const files = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort();
  return Promise.all(
    files.map(async (name) => ({ name, sql: await readFile(join(dir, name), 'utf8') })),
  );
}

async function migrate() {
  const client = await pool.connect();
  try {
    await client.query('SELECT pg_advisory_lock($1)', [MIGRATION_LOCK_ID]);
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        name text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
      )`);
    const { rows } = await client.query<{ name: string }>('SELECT name FROM schema_migrations');
    const applied = new Set(rows.map((r) => r.name));

    for (const file of await sqlFiles(join(DB_DIR, 'migrations'))) {
      if (applied.has(file.name)) continue;
      await client.query('BEGIN');
      try {
        await client.query(file.sql);
        await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file.name]);
        await client.query('COMMIT');
        console.log(`applied ${file.name}`);
      } catch (err) {
        await client.query('ROLLBACK');
        throw new Error(`migration ${file.name} failed: ${(err as Error).message}`);
      }
    }
    console.log('migrations up to date');
  } finally {
    await client.query('SELECT pg_advisory_unlock($1)', [MIGRATION_LOCK_ID]).catch(() => {});
    client.release();
  }
}

async function seed() {
  for (const file of await sqlFiles(join(DB_DIR, 'seeds'))) {
    await pool.query(file.sql);
    console.log(`seeded ${file.name}`);
  }
}

const command = process.argv[2];
const run = command === 'migrate' ? migrate : command === 'seed' ? seed : null;

if (!run) {
  console.error('usage: cli <migrate|seed>');
  process.exit(1);
}

run()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
