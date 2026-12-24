import { SignJWT, jwtVerify } from 'jose';
import type { CookieOptions } from 'express';
import type { UserRole } from '@careslot/shared';
import { env, isProd } from '../config/env';

const secret = new TextEncoder().encode(env.JWT_SECRET);
const ISSUER = 'careslot-api';

export interface SessionClaims {
  userId: string;
  businessId: string;
  role: UserRole;
}

export async function signSession(claims: SessionClaims): Promise<string> {
  return new SignJWT({ bid: claims.businessId, role: claims.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(claims.userId)
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(`${env.SESSION_DAYS}d`)
    .sign(secret);
}

export async function verifySession(token: string): Promise<SessionClaims | null> {
  try {
    const { payload } = await jwtVerify(token, secret, { issuer: ISSUER, algorithms: ['HS256'] });
    if (!payload.sub || typeof payload.bid !== 'string') return null;
    return { userId: payload.sub, businessId: payload.bid, role: payload.role as UserRole };
  } catch {
    return null;
  }
}

export const sessionCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: 'lax',
  path: '/',
  maxAge: env.SESSION_DAYS * 24 * 60 * 60 * 1000,
};
