import { beforeEach, describe, expect, it, vi } from 'vitest';

const cookieValue = vi.hoisted(() => ({ token: '' as string | undefined }));
const findUnique = vi.hoisted(() => vi.fn());

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: () => (cookieValue.token ? { value: cookieValue.token } : undefined),
  }),
}));
vi.mock('./prisma', () => ({ prisma: { user: { findUnique } } }));

import { getCurrentUser } from './getCurrentUser';
import { signToken } from './jwt';

const dbUser = { id: 'u1', role: 'SALES', tokenVersion: 2 };

describe('getCurrentUser', () => {
  beforeEach(() => {
    vi.stubEnv('JWT_SECRET', 'test-secret');
    findUnique.mockResolvedValue(dbUser);
  });

  it('accepts a token with the current tokenVersion', async () => {
    cookieValue.token = signToken({ userId: 'u1', role: 'SALES', tokenVersion: 2 });
    expect(await getCurrentUser()).toEqual(dbUser);
  });

  it('rejects a token issued before the password changed', async () => {
    cookieValue.token = signToken({ userId: 'u1', role: 'SALES', tokenVersion: 1 });
    expect(await getCurrentUser()).toBeNull();
  });

  it('rejects a token without a tokenVersion (issued before this check existed)', async () => {
    cookieValue.token = signToken({ userId: 'u1', role: 'SALES' } as never);
    expect(await getCurrentUser()).toBeNull();
  });

  it('returns null with no cookie', async () => {
    cookieValue.token = undefined;
    expect(await getCurrentUser()).toBeNull();
  });
});
