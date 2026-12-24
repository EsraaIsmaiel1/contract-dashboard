import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import * as bcrypt from 'bcrypt';
import { setSessionCookie } from '@/lib/jwt';
import {
  lockIfSpent,
  LOCKOUT_MINUTES,
  lockoutMinutesLeft,
  refundAttempt,
  reserveAttempt,
} from '@/lib/loginLockout';
import { consumeSecondFactor } from '@/lib/twoFactor';

function lockedResponse(minutes: number) {
  return NextResponse.json(
    {
      message: `Too many failed sign-in attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`,
    },
    { status: 429 },
  );
}

async function countFailure(userId: string, message: string) {
  if (await lockIfSpent(userId)) return lockedResponse(LOCKOUT_MINUTES);
  return NextResponse.json({ message }, { status: 401 });
}

export async function POST(req: Request) {
  const { email, password, code } = ((await req.json().catch(() => null)) ?? {}) as {
    email?: unknown;
    password?: unknown;
    code?: unknown;
  };
  if (typeof email !== 'string' || typeof password !== 'string') {
    return NextResponse.json({ message: 'Email and password are required' }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
  }

  // Check the lock before the password, so a locked account says nothing about whether a guess was right.
  const minutesLeft = lockoutMinutesLeft(user.lockedUntil);
  if (minutesLeft > 0) return lockedResponse(minutesLeft);

  if (!(await reserveAttempt(user.id))) return lockedResponse(LOCKOUT_MINUTES);

  const isValid = await bcrypt.compare(password, user.password);

  if (!isValid) return countFailure(user.id, 'Invalid credentials');

  // Before the counter resets, so knowing the password doesn't buy unlimited code guesses.
  if (user.totpEnabled) {
    if (typeof code !== 'string' || !code.trim()) {
      await refundAttempt(user.id);
      return NextResponse.json(
        { message: 'Enter the code from your authenticator app', twoFactorRequired: true },
        { status: 401 },
      );
    }
    if (!(await consumeSecondFactor(user, code))) {
      return countFailure(user.id, 'That code is not valid');
    }
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { failedLogins: 0, lockedUntil: null },
  });

  const response = NextResponse.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl,
  });

  setSessionCookie(response, user);
  return response;
}
