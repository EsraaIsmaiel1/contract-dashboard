import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireOwnAccount } from '@/lib/requireAuth';

export async function GET() {
  const [user, errorRes] = await requireAuth();
  if (errorRes) return errorRes;

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });

  return NextResponse.json(notifications);
}

// Marks all of the current user's notifications as read.
export async function PATCH() {
  const [user, errorRes] = await requireOwnAccount();
  if (errorRes) return errorRes;

  await prisma.notification.updateMany({
    where: { userId: user.id, read: false },
    data: { read: true },
  });

  return NextResponse.json({ message: 'ok' });
}
