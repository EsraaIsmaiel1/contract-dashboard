import jwt from 'jsonwebtoken';
import type { NextResponse } from 'next/server';

// Read at call time so a missing secret fails with a clear message instead of signing with "undefined".
function secret() {
  const value = process.env.JWT_SECRET;
  if (!value) throw new Error('JWT_SECRET is not set');
  return value;
}

type TokenPayload = {
  userId: string;
  role: string;
  tokenVersion: number;
};

export function signToken(payload: TokenPayload) {
  return jwt.sign(payload, secret(), {
    expiresIn: '1d',
  });
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, secret()) as TokenPayload;
}

/** Signs a token for the user's current tokenVersion and sets it as the session cookie. */
export function setSessionCookie(
  response: NextResponse,
  user: { id: string; role: string; tokenVersion: number },
) {
  const token = signToken({ userId: user.id, role: user.role, tokenVersion: user.tokenVersion });
  response.cookies.set('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
  });
}
