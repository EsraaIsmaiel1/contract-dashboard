import { beforeEach, describe, expect, it, vi } from 'vitest';

// Just enough of updateMany: the where is checked and the write applied in one step, as in the DB.
const row = vi.hoisted(() => ({ failedLogins: 0, lockedUntil: null as Date | null }));
vi.mock('./prisma', () => ({
  prisma: {
    user: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the query shape is what is under test
      updateMany: async ({ where, data }: any) => {
        const n = row.failedLogins;
        const f = where.failedLogins;
        if (f.lt !== undefined && !(n < f.lt)) return { count: 0 };
        if (f.gte !== undefined && !(n >= f.gte)) return { count: 0 };
        if (f.gt !== undefined && !(n > f.gt)) return { count: 0 };
        if (where.OR && row.lockedUntil && row.lockedUntil > where.OR[1].lockedUntil.lte) {
          return { count: 0 };
        }
        const next = data.failedLogins;
        row.failedLogins = next.increment ? n + 1 : next.decrement ? n - 1 : next;
        if ('lockedUntil' in data) row.lockedUntil = data.lockedUntil;
        return { count: 1 };
      },
    },
  },
}));

import {
  lockIfSpent,
  lockoutMinutesLeft,
  LOCKOUT_MINUTES,
  refundAttempt,
  reserveAttempt,
} from './loginLockout';

const now = new Date('2026-12-17T12:00:00.000Z');

beforeEach(() => {
  row.failedLogins = 0;
  row.lockedUntil = null;
});

describe('reserveAttempt', () => {
  it('lets only 5 of many parallel requests through, then locks', async () => {
    const results = await Promise.all(Array.from({ length: 200 }, () => reserveAttempt('u', now)));
    expect(results.filter(Boolean)).toHaveLength(5);
    expect(row.lockedUntil?.getTime()).toBe(now.getTime() + LOCKOUT_MINUTES * 60_000);
  });

  it('locks on the fifth failure, and allows 5 more once the lock passes', async () => {
    for (let i = 0; i < 4; i++) {
      await reserveAttempt('u', now);
      expect(await lockIfSpent('u', now)).toBe(false);
    }
    await reserveAttempt('u', now);
    expect(await lockIfSpent('u', now)).toBe(true);
    expect(await reserveAttempt('u', now)).toBe(false);
    const later = new Date(now.getTime() + LOCKOUT_MINUTES * 60_000);
    expect(await reserveAttempt('u', later)).toBe(true);
  });

  it('does not count a refunded try', async () => {
    for (let i = 0; i < 20; i++) {
      expect(await reserveAttempt('u', now)).toBe(true);
      await refundAttempt('u');
    }
  });
});

describe('lockoutMinutesLeft', () => {
  it('is 0 when not locked or the lock has passed', () => {
    expect(lockoutMinutesLeft(null, now)).toBe(0);
    expect(lockoutMinutesLeft(new Date(now.getTime() - 1000), now)).toBe(0);
  });
  it('rounds the remaining time up to whole minutes', () => {
    expect(lockoutMinutesLeft(new Date(now.getTime() + 61_000), now)).toBe(2);
  });
});
