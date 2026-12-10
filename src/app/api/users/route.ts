import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, forbiddenResponse } from '@/lib/requireAuth';

export async function GET() {
  const [user, errorRes] = await requireAuth();
  if (errorRes) return errorRes;
  if (user.role !== 'ADMIN') return forbiddenResponse();

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
  return NextResponse.json(users);
}
