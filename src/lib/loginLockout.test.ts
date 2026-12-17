import { describe, expect, it } from 'vitest';
import { afterFailedLogin, lockoutMinutesLeft, LOCKOUT_MINUTES } from './loginLockout';

const now = new Date('2026-12-17T12:00:00.000Z');

describe('afterFailedLogin', () => {
  it('counts failures below the limit without locking', () => {
    expect(afterFailedLogin(0, now)).toEqual({ failedLogins: 1, lockedUntil: null });
    expect(afterFailedLogin(3, now)).toEqual({ failedLogins: 4, lockedUntil: null });
  });
  it('locks on the fifth failure and restarts the count', () => {
    const result = afterFailedLogin(4, now);
    expect(result.failedLogins).toBe(0);
    expect(result.lockedUntil?.getTime()).toBe(now.getTime() + LOCKOUT_MINUTES * 60_000);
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
