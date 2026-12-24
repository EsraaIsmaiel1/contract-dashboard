import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ contract: { findMany: vi.fn(), updateMany: vi.fn() } }));
const notify = vi.hoisted(() => vi.fn());
vi.mock('./prisma', () => ({ prisma: db }));
vi.mock('./notify', () => ({ notify }));

import { notifyEndingSoon } from './endingSoon';

const contract = {
  id: 'c1',
  createdById: 'u1',
  endDate: new Date('2027-01-10T00:00:00Z'),
  client: { name: 'Acme' },
};

beforeEach(() => {
  vi.resetAllMocks();
  db.contract.findMany.mockResolvedValue([contract]);
  db.contract.updateMany.mockResolvedValue({ count: 1 });
});

describe('notifyEndingSoon', () => {
  it('looks 30 days ahead from the start of today, at approved contracts not yet told', async () => {
    await notifyEndingSoon(new Date('2026-12-24T15:00:00Z'));
    expect(db.contract.findMany.mock.calls[0][0].where).toEqual({
      status: 'APPROVED',
      endDate: { gte: new Date('2026-12-24T00:00:00Z'), lte: new Date('2027-01-23T00:00:00Z') },
      endingSoonNotifiedAt: null,
    });
    expect(notify).toHaveBeenCalledWith(['u1'], 'The Acme contract ends on Jan 10, 2027', 'c1');
  });

  it('stays quiet when another run already claimed the contract', async () => {
    db.contract.updateMany.mockResolvedValue({ count: 0 });
    expect(await notifyEndingSoon()).toBe(0);
    expect(notify).not.toHaveBeenCalled();
  });

  it('releases the claim when sending fails, so the next run retries', async () => {
    notify.mockRejectedValue(new Error('db down'));
    await expect(notifyEndingSoon()).rejects.toThrow('db down');
    expect(db.contract.updateMany.mock.lastCall![0].data).toEqual({ endingSoonNotifiedAt: null });
  });
});
