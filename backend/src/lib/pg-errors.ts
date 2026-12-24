interface PgError {
  code?: string;
  constraint?: string;
}

export function pgErrorOf(err: unknown): PgError {
  return typeof err === 'object' && err !== null ? (err as PgError) : {};
}

export const PG = {
  UNIQUE_VIOLATION: '23505',
  FOREIGN_KEY_VIOLATION: '23503',
  EXCLUSION_VIOLATION: '23P01',
} as const;
