import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

export async function POST(req: Request) {
  const { email } = (await req.json()) as { email?: string };

  if (!email) {
    return NextResponse.json({ message: 'Email is required' }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });

  // Always return success to avoid email enumeration
  if (!user) {
    return NextResponse.json({
      message: 'If an account exists with this email, a reset link has been sent.',
    });
  }

  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await prisma.passwordResetToken.create({
    data: { token, expiresAt, userId: user.id },
  });

  // shortcut: link is only logged in development, never emailed; add an email provider before real users.
  // Never log it in production: anyone who can read the logs could take over the account.
  if (process.env.NODE_ENV !== 'production') {
    const resetUrl = new URL(`/reset-password?token=${token}`, req.url).toString();
    console.log(`[DEV] Password reset link for ${email}: ${resetUrl}`);
  }

  return NextResponse.json({
    message: 'If an account exists with this email, a reset link has been sent.',
  });
}
