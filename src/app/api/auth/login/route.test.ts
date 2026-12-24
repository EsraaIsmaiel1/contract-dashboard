// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn(), update: vi.fn(), updateMany: vi.fn() },
}));
vi.mock('@/lib/prisma', () => ({ prisma: db }));
vi.mock('bcrypt', () => ({ compare: vi.fn(async (given: string) => given === 'right') }));

import { POST } from './route';
import { base32Encode, hashRecoveryCode, totpAt } from '@/lib/totp';

const secret = base32Encode(Buffer.from('12345678901234567890'));
const user = {
  id: 'u1',
  name: 'Sam',
  email: 's@x.test',
  role: 'SALES',
  password: 'hash',
  tokenVersion: 0,
  failedLogins: 2,
  lockedUntil: null,
  totpEnabled: true,
  totpSecret: secret,
  totpLastStep: null,
  recoveryCodes: [hashRecoveryCode('abcde-12345')],
};
const login = (body: object) =>
  POST(new Request('http://test', { method: 'POST', body: JSON.stringify(body) }));
const password = { email: user.email, password: 'right' };

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('JWT_SECRET', 'test-secret');
  db.user.findUnique.mockResolvedValue(user);
  db.user.updateMany.mockResolvedValue({ count: 1 });
});

describe('login with two-factor on', () => {
  it('asks for a code without signing in or resetting the failure count', async () => {
    const res = await login(password);
    expect(res.status).toBe(401);
    expect(await res.json()).toMatchObject({ twoFactorRequired: true });
    expect(res.cookies.get('token')).toBeUndefined();
    expect(db.user.update).not.toHaveBeenCalled();
    // The try it reserved is handed back.
    expect(db.user.updateMany.mock.lastCall![0].data).toEqual({ failedLogins: { decrement: 1 } });
  });

  it('spends a try on a wrong code', async () => {
    // The try is reserved, and it was not the last one.
    db.user.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValue({ count: 0 });
    const res = await login({ ...password, code: '000000x' });
    expect(res.status).toBe(401);
    expect(db.user.updateMany.mock.calls[0][0].data).toEqual({ failedLogins: { increment: 1 } });
    expect(db.user.update).not.toHaveBeenCalled();
  });

  it('checks nothing once the tries are spent', async () => {
    db.user.updateMany.mockResolvedValue({ count: 0 });
    expect((await login({ ...password, code: 'abcde-12345' })).status).toBe(429);
  });

  it('signs in with a current app code', async () => {
    const code = totpAt(secret, Math.floor(Date.now() / 30_000));
    const res = await login({ ...password, code });
    expect(res.status).toBe(200);
    expect(res.cookies.get('token')).toBeDefined();
  });

  it('uses up a recovery code', async () => {
    const res = await login({ ...password, code: 'ABCDE-12345' });
    expect(res.status).toBe(200);
    expect(db.user.updateMany.mock.calls[1][0].data).toEqual({ recoveryCodes: [] });
  });

  it('refuses a code another request just used', async () => {
    // Reserve succeeds, consuming the code loses the race, then no lock is due.
    db.user.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValue({ count: 0 });
    expect((await login({ ...password, code: 'abcde-12345' })).status).toBe(401);
  });
});
