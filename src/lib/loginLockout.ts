export const MAX_FAILED_LOGINS = 5;
export const LOCKOUT_MINUTES = 15;

/** Whole minutes left on a lockout, rounded up; 0 when the account isn't locked. */
export function lockoutMinutesLeft(lockedUntil: Date | null, now = new Date()) {
  if (!lockedUntil || lockedUntil <= now) return 0;
  return Math.ceil((lockedUntil.getTime() - now.getTime()) / 60_000);
}

/** Counter update after a wrong password. The count restarts once it locks, so each lockout allows 5 more tries. */
export function afterFailedLogin(failedLogins: number, now = new Date()) {
  const count = failedLogins + 1;
  if (count < MAX_FAILED_LOGINS) return { failedLogins: count, lockedUntil: null };
  return {
    failedLogins: 0,
    lockedUntil: new Date(now.getTime() + LOCKOUT_MINUTES * 60_000),
  };
}
