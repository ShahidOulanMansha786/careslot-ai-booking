import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { AUTH_COOKIE } from '@careslot/shared';

const business = {
  id: 'b1',
  name: 'Test Clinic',
  slug: 'careslot-clinic',
  timezone: 'Asia/Karachi',
  currency: 'PKR',
};
const user = {
  id: 'u1',
  email: 'ali@example.com',
  fullName: 'Ali Khan',
  phone: null,
  role: 'patient',
};

const users = {
  createUser: vi.fn(),
  findUserByEmail: vi.fn(),
  findUserById: vi.fn(),
};
vi.mock('../src/modules/users/user.repository', () => users);
vi.mock('../src/modules/businesses/business.repository', () => ({
  findBusinessBySlug: vi.fn(async (slug: string) => (slug === business.slug ? business : null)),
  findBusinessById: vi.fn(async () => business),
}));
vi.mock('../src/db/pool', () => ({ pingDb: vi.fn(), pool: {} }));

const { createApp } = await import('../src/app');
const app = createApp();

const sessionCookie = (res: request.Response) =>
  ([] as string[])
    .concat(res.headers['set-cookie'] ?? [])
    .find((c) => c.startsWith(`${AUTH_COOKIE}=`));

beforeEach(() => vi.clearAllMocks());

describe('POST /api/v1/auth/register', () => {
  const body = { fullName: 'Ali Khan', email: 'Ali@Example.com ', password: 'secret123' };

  it('creates the user, sets an httpOnly cookie and never returns the hash', async () => {
    users.createUser.mockResolvedValue(user);
    const res = await request(app).post('/api/v1/auth/register').send(body);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ user, business });
    expect(JSON.stringify(res.body)).not.toMatch(/hash/i);
    expect(sessionCookie(res)).toMatch(/HttpOnly/);
    expect(sessionCookie(res)).toMatch(/SameSite=Lax/);

    const saved = users.createUser.mock.calls[0]![0];
    expect(saved.email).toBe('ali@example.com');
    expect(await bcrypt.compare('secret123', saved.passwordHash)).toBe(true);
  });

  it('returns 400 with field errors for bad input', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ fullName: 'A', email: 'nope', password: 'short' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
    expect(Object.keys(res.body.error.details)).toEqual(
      expect.arrayContaining(['fullName', 'email', 'password']),
    );
    expect(users.createUser).not.toHaveBeenCalled();
  });

  it('returns 409 when the email is already used', async () => {
    users.createUser.mockRejectedValue(Object.assign(new Error('dup'), { code: '23505' }));
    const res = await request(app).post('/api/v1/auth/register').send(body);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  it('returns 404 for an unknown clinic', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...body, businessSlug: 'nowhere' });
    expect(res.status).toBe(404);
  });
});

describe('POST /api/v1/auth/login', () => {
  it('logs in with the right password', async () => {
    users.findUserByEmail.mockResolvedValue({
      ...user,
      passwordHash: await bcrypt.hash('secret123', 4),
    });
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'ali@example.com', password: 'secret123' });

    expect(res.status).toBe(200);
    expect(res.body.user).toEqual(user);
    expect(sessionCookie(res)).toBeDefined();
  });

  it('gives the same 401 for a wrong password and an unknown email', async () => {
    users.findUserByEmail.mockResolvedValueOnce({
      ...user,
      passwordHash: await bcrypt.hash('other123', 4),
    });
    const wrong = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'ali@example.com', password: 'secret123' });

    users.findUserByEmail.mockResolvedValueOnce(null);
    const unknown = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'who@example.com', password: 'secret123' });

    for (const res of [wrong, unknown]) {
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    }
    expect(sessionCookie(wrong)).toBeUndefined();
  });
});

describe('session', () => {
  async function loginCookie() {
    users.findUserByEmail.mockResolvedValue({
      ...user,
      passwordHash: await bcrypt.hash('secret123', 4),
    });
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'ali@example.com', password: 'secret123' });
    return sessionCookie(res)!.split(';')[0]!;
  }

  it('GET /me returns 401 without a cookie', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  });

  it('GET /me returns 401 for a forged token', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', `${AUTH_COOKIE}=abc.def.ghi`);
    expect(res.status).toBe(401);
  });

  it('GET /me returns the user for a valid session', async () => {
    users.findUserById.mockResolvedValue(user);
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', await loginCookie());
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ user, business });
    expect(users.findUserById).toHaveBeenCalledWith('b1', 'u1');
  });

  it('POST /logout clears the cookie', async () => {
    const res = await request(app)
      .post('/api/v1/auth/logout')
      .set('Cookie', await loginCookie());
    expect(res.status).toBe(204);
    expect(sessionCookie(res)).toMatch(/Expires=Thu, 01 Jan 1970/);
  });
});
