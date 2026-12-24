import type { SessionClaims } from '../lib/session';

declare global {
  namespace Express {
    interface Request {
      auth?: SessionClaims;
      validated?: { body?: unknown; query?: unknown; params?: unknown };
    }
  }
}

export {};
