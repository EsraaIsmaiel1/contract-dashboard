import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireOwnAccount } from '@/lib/requireAuth';
import { profileUpdateSchema } from '@/lib/validations/profile';

async function loadProfile(userId: string) {
  const [user, contracts, activities] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        location: true,
        bio: true,
        avatarUrl: true,
        createdAt: true,
      },
    }),
    prisma.contract.findMany({
      where: { createdById: userId },
      select: { status: true, value: true },
    }),
    prisma.contractActivity.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { id: true, action: true, description: true, createdAt: true, contractId: true },
    }),
  ]);

  return {
    ...user,
    role: user.role.toLowerCase(),
    stats: {
      contractsCreated: contracts.length,
      approvedContracts: contracts.filter((c) => c.status === 'APPROVED').length,
      totalValue: contracts.reduce((sum, c) => sum + c.value, 0),
    },
    activities,
  };
}

export async function GET() {
  const [user, errorRes] = await requireAuth();
  if (errorRes) return errorRes;
  return NextResponse.json(await loadProfile(user.id));
}

export async function PATCH(req: Request) {
  const [user, errorRes] = await requireOwnAccount();
  if (errorRes) return errorRes;

  const parsed = profileUpdateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0].message }, { status: 400 });
  }

  const { email } = parsed.data;
  if (email && email !== user.email) {
    const taken = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (taken) {
      return NextResponse.json(
        { message: 'An account with this email already exists' },
        { status: 409 },
      );
    }
  }

  await prisma.user.update({ where: { id: user.id }, data: parsed.data });
  return NextResponse.json(await loadProfile(user.id));
}
