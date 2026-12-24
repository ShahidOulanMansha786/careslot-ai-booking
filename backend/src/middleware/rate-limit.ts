import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env';

function limiter(windowMinutes: number, limit: number, message: string) {
  return rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => env.NODE_ENV === 'test',
    handler: (_req, res) => {
      res.status(429).json({ error: { code: 'RATE_LIMITED', message } });
    },
  });
}

export const chatLimiter = limiter(
  1,
  20,
  'You are sending messages too fast. Please wait a moment.',
);

export const globalLimiter = limiter(1, 300, 'Too many requests. Please wait a moment.');
export const authLimiter = limiter(
  15,
  20,
  'Too many login attempts. Please try again in a few minutes.',
);
