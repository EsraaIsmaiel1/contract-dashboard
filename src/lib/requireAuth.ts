import { NextResponse } from 'next/server';
import { getCurrentUser } from './getCurrentUser';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

/**
 * Guard for API route handlers. Returns the authenticated user or a 401 response.
 * Usage:
 *   const [user, errorRes] = await requireAuth();
 *   if (errorRes) return errorRes;
 */
export async function requireAuth(): Promise<[AuthUser, null] | [null, NextResponse]> {
  const user = await getCurrentUser();
  if (!user) {
    return [null, NextResponse.json({ message: 'Unauthorized' }, { status: 401 })];
  }
  // The one gate every data route goes through, so a pending account can't read anything.
  if (user.role === 'PENDING') {
    return [null, forbiddenResponse('Your account is waiting for an admin to approve it')];
  }
  return [user as AuthUser, null];
}

export function forbiddenResponse(message = 'Forbidden') {
  return NextResponse.json({ message }, { status: 403 });
}

/** For changes to your own account, which the shared demo login must not make. */
export async function requireOwnAccount(): ReturnType<typeof requireAuth> {
  const [user, errorRes] = await requireAuth();
  if (user?.role === 'DEMO') return [null, forbiddenResponse('The demo account is read-only')];
  return errorRes ? [null, errorRes] : [user, null];
}
