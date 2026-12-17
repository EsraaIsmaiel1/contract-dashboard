import { z } from 'zod';

export const ROLES = ['ADMIN', 'SALES', 'VIEWER'] as const;

export const roleUpdateSchema = z.object({ role: z.enum(ROLES) });

/**
 * Self sign-ups are read-only; an admin promotes them on the Users page.
 * The very first account becomes admin so a fresh production database has someone who can.
 */
export function roleForNewUser(existingUserCount: number): (typeof ROLES)[number] {
  return existingUserCount === 0 ? 'ADMIN' : 'VIEWER';
}

/** Admins can't change their own role, so the last admin can't lock everyone out. */
export function roleChangeError(actorId: string, targetId: string) {
  return actorId === targetId ? 'You cannot change your own role' : null;
}
