import type { Request, RequestHandler } from 'express';
import { AUTH_COOKIE } from '@careslot/shared';
import { AppError } from '../lib/app-error';
import { verifySession, type SessionClaims } from '../lib/session';

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const token = req.cookies?.[AUTH_COOKIE];
  const claims = token ? await verifySession(token) : null;
  if (!claims) return next(new AppError(401, 'UNAUTHORIZED', 'Please log in to continue.'));
  req.auth = claims;
  next();
};

export function authOf(req: Request): SessionClaims {
  if (!req.auth) throw new AppError(401, 'UNAUTHORIZED', 'Please log in to continue.');
  return req.auth;
}
