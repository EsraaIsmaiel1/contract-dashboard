import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  userPreference: { findMany: vi.fn() },
  notification: { createMany: vi.fn() },
  user: { findMany: vi.fn() },
}));
vi.mock('./prisma', () => ({ prisma: db }));

import { notify, notifyAdminsOfPending } from './notify';

describe('notify', () => {
  beforeEach(() => vi.clearAllMocks());

  it('skips users who turned off contract updates', async () => {
    db.userPreference.findMany.mockResolvedValue([{ userId: 'b' }]);
    await notify(['a', 'b'], 'hello');
    expect(db.notification.createMany).toHaveBeenCalledWith({
      data: [{ userId: 'a', text: 'hello' }],
    });
  });

  it('writes nothing when everyone opted out or there is no one', async () => {
    db.userPreference.findMany.mockResolvedValue([{ userId: 'a' }]);
    await notify(['a'], 'hello');
    await notify([], 'hello');
    expect(db.notification.createMany).not.toHaveBeenCalled();
  });

  it('asks only for admins other than the actor', async () => {
    db.user.findMany.mockResolvedValue([{ id: 'admin2' }]);
    db.userPreference.findMany.mockResolvedValue([]);
    await notifyAdminsOfPending({ id: 'admin1', name: 'Sam' }, 'Acme');
    expect(db.user.findMany).toHaveBeenCalledWith({
      where: { role: 'ADMIN', id: { not: 'admin1' } },
      select: { id: true },
    });
    expect(db.notification.createMany).toHaveBeenCalledWith({
      data: [{ userId: 'admin2', text: 'Sam submitted the Acme contract for review' }],
    });
  });
});
