import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import * as bcrypt from 'bcrypt';
import { setSessionCookie } from '@/lib/jwt';
import { afterFailedLogin, lockoutMinutesLeft } from '@/lib/loginLockout';

function lockedResponse(minutes: number) {
  return NextResponse.json(
    {
      message: `Too many failed sign-in attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`,
    },
    { status: 429 },
  );
}

export async function POST(req: Request) {
  const { email, password } = ((await req.json().catch(() => null)) ?? {}) as {
    email?: unknown;
    password?: unknown;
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

  const isValid = await bcrypt.compare(password, user.password);

  if (!isValid) {
    const next = afterFailedLogin(user.failedLogins);
    await prisma.user.update({ where: { id: user.id }, data: next });
    if (next.lockedUntil) return lockedResponse(lockoutMinutesLeft(next.lockedUntil));
    return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
  }

  if (user.failedLogins > 0 || user.lockedUntil) {
    await prisma.user.update({
      where: { id: user.id },
      data: { failedLogins: 0, lockedUntil: null },
    });
  }

  const response = NextResponse.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });

  setSessionCookie(response, user);
  return response;
}
