import bcrypt from 'bcryptjs';
import type { PublicBusiness, SessionResponse } from '@careslot/shared';
import { env } from '../../config/env';
import { AppError } from '../../lib/app-error';
import { PG, pgErrorOf } from '../../lib/pg-errors';
import { signSession, type SessionClaims } from '../../lib/session';
import { findBusinessById, findBusinessBySlug } from '../businesses/business.repository';
import { createUser, findUserByEmail, findUserById } from '../users/user.repository';

const BCRYPT_COST = 10;
// Compared against when the email is unknown, so both cases take the same time
const DUMMY_HASH = bcrypt.hashSync('timing-safe-placeholder', BCRYPT_COST);

const invalidCredentials = () =>
  new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is not correct.');

async function resolveBusiness(slug?: string): Promise<PublicBusiness> {
  const business = await findBusinessBySlug(slug ?? env.DEFAULT_BUSINESS_SLUG);
  if (!business) throw new AppError(404, 'NOT_FOUND', 'Clinic not found.');
  return business;
}

interface AuthResult extends SessionResponse {
  token: string;
}

export async function register(input: {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  businessSlug?: string;
}): Promise<AuthResult> {
  const business = await resolveBusiness(input.businessSlug);
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);

  try {
    const user = await createUser({
      businessId: business.id,
      email: input.email,
      passwordHash,
      fullName: input.fullName,
      phone: input.phone,
    });
    const token = await signSession({ userId: user.id, businessId: business.id, role: user.role });
    return { user, business, token };
  } catch (err) {
    if (pgErrorOf(err).code === PG.UNIQUE_VIOLATION) {
      throw new AppError(409, 'EMAIL_TAKEN', 'An account with this email already exists.', {
        email: ['An account with this email already exists'],
      });
    }
    throw err;
  }
}

export async function login(input: {
  email: string;
  password: string;
  businessSlug?: string;
}): Promise<AuthResult> {
  const business = await resolveBusiness(input.businessSlug);
  const found = await findUserByEmail(business.id, input.email);
  const ok = await bcrypt.compare(input.password, found?.passwordHash ?? DUMMY_HASH);
  if (!found || !ok) throw invalidCredentials();

  const { passwordHash: _hash, ...user } = found;
  const token = await signSession({ userId: user.id, businessId: business.id, role: user.role });
  return { user, business, token };
}

export async function currentSession(claims: SessionClaims): Promise<SessionResponse> {
  const [user, business] = await Promise.all([
    findUserById(claims.businessId, claims.userId),
    findBusinessById(claims.businessId),
  ]);
  if (!user || !business) throw new AppError(401, 'UNAUTHORIZED', 'Please log in to continue.');
  return { user, business };
}
