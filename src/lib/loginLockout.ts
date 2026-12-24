import { prisma } from './prisma';

export const MAX_FAILED_LOGINS = 5;
export const LOCKOUT_MINUTES = 15;

/** Whole minutes left on a lockout, rounded up; 0 when the account isn't locked. */
export function lockoutMinutesLeft(lockedUntil: Date | null, now = new Date()) {
  if (!lockedUntil || lockedUntil <= now) return 0;
  return Math.ceil((lockedUntil.getTime() - now.getTime()) / 60_000);
}

/**
 * Claims one of the account's tries BEFORE the password or code is checked, in a single
 * conditional write, so parallel requests can't all slip in under the limit. False means locked.
 * `failedLogins` therefore counts tries that haven't succeeded.
 */
export async function reserveAttempt(userId: string, now = new Date()) {
  const claim = await prisma.user.updateMany({
    where: {
      id: userId,
      failedLogins: { lt: MAX_FAILED_LOGINS },
      OR: [{ lockedUntil: null }, { lockedUntil: { lte: now } }],
    },
    data: { failedLogins: { increment: 1 } },
  });
  if (claim.count === 1) return true;
  await lockIfSpent(userId, now);
  return false;
}

/** After a failed try: locks the account if it was the last one. True if this call locked it. */
export async function lockIfSpent(userId: string, now = new Date()) {
  const locked = await prisma.user.updateMany({
    where: { id: userId, failedLogins: { gte: MAX_FAILED_LOGINS } },
    data: { failedLogins: 0, lockedUntil: new Date(now.getTime() + LOCKOUT_MINUTES * 60_000) },
  });
  return locked.count === 1;
}

/** Gives back a try that wasn't a wrong guess. */
export async function refundAttempt(userId: string) {
  await prisma.user.updateMany({
    where: { id: userId, failedLogins: { gt: 0 } },
    data: { failedLogins: { decrement: 1 } },
  });
}
