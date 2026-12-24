import { NextResponse } from 'next/server';
import * as bcrypt from 'bcrypt';
import { prisma } from '@/lib/prisma';
import { requireOwnAccount } from '@/lib/requireAuth';
import { setSessionCookie } from '@/lib/jwt';
import { passwordChangeSchema } from '@/lib/validations/profile';

export async function POST(req: Request) {
  const [user, errorRes] = await requireOwnAccount();
  if (errorRes) return errorRes;

  const parsed = passwordChangeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0].message }, { status: 400 });
  }

  const { password } = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { password: true },
  });
  if (!(await bcrypt.compare(parsed.data.currentPassword, password))) {
    return NextResponse.json({ message: 'Current password is incorrect' }, { status: 400 });
  }

  // Bumping tokenVersion signs out every other session; this one gets a fresh token.
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      password: await bcrypt.hash(parsed.data.newPassword, 10),
      tokenVersion: { increment: 1 },
    },
  });
  const response = NextResponse.json({ message: 'Password updated' });
  setSessionCookie(response, updated);
  return response;
}
