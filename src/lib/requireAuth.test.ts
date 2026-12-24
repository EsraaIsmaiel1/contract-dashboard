// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

const currentUser = vi.hoisted(() => vi.fn());
vi.mock('./getCurrentUser', () => ({ getCurrentUser: currentUser }));

import { requireAuth } from './requireAuth';

describe('requireAuth', () => {
  it('refuses an account no admin has approved yet', async () => {
    currentUser.mockResolvedValue({ id: 'u1', role: 'PENDING' });
    const [user, res] = await requireAuth();
    expect(user).toBeNull();
    expect(res?.status).toBe(403);
  });

  it('lets an approved account through', async () => {
    currentUser.mockResolvedValue({ id: 'u1', role: 'VIEWER' });
    const [user, res] = await requireAuth();
    expect(res).toBeNull();
    expect(user?.id).toBe('u1');
  });

  it('asks a signed-out visitor to sign in', async () => {
    currentUser.mockResolvedValue(null);
    expect((await requireAuth())[1]?.status).toBe(401);
  });
});
