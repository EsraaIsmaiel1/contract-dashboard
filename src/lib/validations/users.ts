import { z } from 'zod';

export const ROLES = ['ADMIN', 'SALES', 'VIEWER'] as const;

export const roleUpdateSchema = z.object({ role: z.enum(ROLES) });

/** Admins can't change their own role, so the last admin can't lock everyone out. */
export function roleChangeError(actorId: string, targetId: string) {
  return actorId === targetId ? 'You cannot change your own role' : null;
}
