import type { Request, Response } from 'express';
import { AUTH_COOKIE, type LoginData, type RegisterData } from '@careslot/shared';
import { sessionCookieOptions } from '../../lib/session';
import { authOf } from '../../middleware/require-auth';
import * as authService from './auth.service';

export async function register(req: Request, res: Response) {
  const { token, ...session } = await authService.register(req.validated!.body as RegisterData);
  req.log.info({ userId: session.user.id }, 'user registered');
  res.cookie(AUTH_COOKIE, token, sessionCookieOptions).status(201).json(session);
}

export async function login(req: Request, res: Response) {
  const { token, ...session } = await authService.login(req.validated!.body as LoginData);
  req.log.info({ userId: session.user.id }, 'user logged in');
  res.cookie(AUTH_COOKIE, token, sessionCookieOptions).json(session);
}

export function logout(_req: Request, res: Response) {
  const { maxAge: _maxAge, ...options } = sessionCookieOptions;
  res.clearCookie(AUTH_COOKIE, options).status(204).end();
}

export async function me(req: Request, res: Response) {
  res.json(await authService.currentSession(authOf(req)));
}
