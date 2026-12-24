import { z } from 'zod';

export const AUTH_COOKIE = 'careslot_session';

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email').max(254));

// bcrypt only uses the first 72 bytes, so longer passwords give a false sense of security
const password = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(72, 'Use at most 72 characters')
  .regex(/[A-Za-z]/, 'Add at least one letter')
  .regex(/\d/, 'Add at least one number');

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(120),
  email,
  password,
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s-]{7,20}$/, 'Enter a valid phone number')
    .optional()
    .or(z.literal('').transform(() => undefined)),
  businessSlug: z.string().optional(),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password').max(72),
  businessSlug: z.string().optional(),
});

export type RegisterInput = z.input<typeof registerSchema>;
export type LoginInput = z.input<typeof loginSchema>;
export type RegisterData = z.output<typeof registerSchema>;
export type LoginData = z.output<typeof loginSchema>;

export type UserRole = 'patient' | 'staff' | 'admin';

export interface PublicUser {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: UserRole;
}

export interface PublicBusiness {
  id: string;
  name: string;
  slug: string;
  timezone: string;
  currency: string;
}

export interface SessionResponse {
  user: PublicUser;
  business: PublicBusiness;
}
