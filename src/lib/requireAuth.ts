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
export async function requireAuth(): Promise<
  [AuthUser, null] | [null, NextResponse]
> {
  const user = await getCurrentUser();
  if (!user) {
    return [
      null,
      NextResponse.json({ message: 'Unauthorized' }, { status: 401 }),
    ];
  }
  return [user as AuthUser, null];
}

export function forbiddenResponse(message = 'Forbidden') {
  return NextResponse.json({ message }, { status: 403 });
}
