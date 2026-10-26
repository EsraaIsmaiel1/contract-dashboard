import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

export async function POST(req: Request) {
  const { email } = (await req.json()) as { email?: string };

  if (!email) {
    return NextResponse.json(
      { message: 'Email is required' },
      { status: 400 },
    );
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

  // In production you'd send an email with a link like:
  // `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}`
  console.log(`[DEV] Password reset token for ${email}: ${token}`);

  return NextResponse.json({
    message: 'If an account exists with this email, a reset link has been sent.',
  });
}
