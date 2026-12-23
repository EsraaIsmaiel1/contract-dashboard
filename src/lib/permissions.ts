/** Viewers are read-only. */
export function canEdit(role: string | undefined) {
  return role === 'ADMIN' || role === 'SALES';
}

/**
 * Why this person can't do this to a contract, or null if they can. Only admins approve or
 * reject, and only admins touch an approved contract (it already counts as revenue).
 * `current` is null when creating; `next` is omitted when the status isn't being set.
 */
export function contractPermissionError(role: string, current: string | null, next?: string) {
  if (role === 'ADMIN') return null;
  if (!canEdit(role)) return 'Forbidden';
  if (current === 'APPROVED') return 'Only an admin can change an approved contract';
  if (next !== current && (next === 'APPROVED' || next === 'REJECTED')) {
    return 'Only an admin can approve or reject contracts';
  }
  return null;
}
