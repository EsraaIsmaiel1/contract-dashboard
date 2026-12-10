import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, forbiddenResponse } from '@/lib/requireAuth';

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const [user, errorRes] = await requireAuth();
  if (errorRes) return errorRes;

  const { id } = await params;

  const contract = await prisma.contract.findUnique({
    where: { id },
    include: {
      client: { select: { name: true } },
      createdBy: { select: { name: true } },
      activities: {
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!contract) {
    return NextResponse.json({ message: 'Contract not found' }, { status: 404 });
  }

  void user;
  return NextResponse.json({
    id: contract.id,
    clientName: contract.client.name,
    clientId: contract.clientId,
    value: contract.value,
    status: contract.status.toLowerCase(),
    createdDate: contract.createdAt.toISOString(),
    createdBy: contract.createdBy.name,
    startDate: contract.startDate.toISOString(),
    endDate: contract.endDate.toISOString(),
    description: contract.description,
    activities: contract.activities.map((a) => ({
      id: a.id,
      action: a.action,
      description: a.description,
      user: a.user.name,
      timestamp: a.createdAt.toISOString(),
    })),
  });
}

export async function PATCH(req: Request, { params }: Params) {
  const [user, errorRes] = await requireAuth();
  if (errorRes) return errorRes;
  if (user.role === 'VIEWER') return forbiddenResponse();

  const { id } = await params;
  const body = await req.json();
  const { clientId, value, status, startDate, endDate, description } = body as Record<
    string,
    string | number | undefined
  >;

  const existing = await prisma.contract.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ message: 'Contract not found' }, { status: 404 });
  }

  if (clientId && typeof clientId === 'string') {
    const clientExists = await prisma.client.findUnique({ where: { id: clientId } });
    if (!clientExists) {
      return NextResponse.json({ message: 'Client not found' }, { status: 404 });
    }
  }

  const statusChanged =
    status && typeof status === 'string' && status.toUpperCase() !== existing.status;

  const contract = await prisma.contract.update({
    where: { id },
    data: {
      ...(clientId && typeof clientId === 'string' && { clientId }),
      ...(value != null && { value: Number(value) }),
      ...(status &&
        typeof status === 'string' && {
          status: status.toUpperCase() as 'APPROVED' | 'PENDING' | 'REJECTED' | 'DRAFT',
        }),
      ...(startDate && typeof startDate === 'string' && { startDate: new Date(startDate) }),
      ...(endDate && typeof endDate === 'string' && { endDate: new Date(endDate) }),
      ...(description && typeof description === 'string' && { description }),
    },
    include: {
      client: { select: { name: true } },
      createdBy: { select: { name: true } },
    },
  });

  const activityAction = statusChanged ? 'Status Updated' : 'Contract Updated';
  const activityDesc = statusChanged
    ? `Contract status changed from ${existing.status.toLowerCase()} to ${(status as string).toLowerCase()}`
    : `Contract details updated`;

  await prisma.contractActivity.create({
    data: {
      action: activityAction,
      description: activityDesc,
      contractId: contract.id,
      userId: user.id,
    },
  });

  // Tell the contract's owner when someone else changes its status, unless they opted out.
  if (statusChanged && existing.createdById !== user.id) {
    const pref = await prisma.userPreference.findUnique({
      where: { userId: existing.createdById },
      select: { contractUpdates: true },
    });
    if (pref?.contractUpdates ?? true) {
      await prisma.notification.create({
        data: {
          userId: existing.createdById,
          text: `${user.name} changed the ${contract.client.name} contract to ${contract.status.toLowerCase()}`,
        },
      });
    }
  }

  return NextResponse.json({
    id: contract.id,
    clientName: contract.client.name,
    clientId: contract.clientId,
    value: contract.value,
    status: contract.status.toLowerCase(),
    createdDate: contract.createdAt.toISOString(),
    createdBy: contract.createdBy.name,
    startDate: contract.startDate.toISOString(),
    endDate: contract.endDate.toISOString(),
    description: contract.description,
  });
}

export async function DELETE(_req: Request, { params }: Params) {
  const [user, errorRes] = await requireAuth();
  if (errorRes) return errorRes;
  if (user.role === 'VIEWER') return forbiddenResponse();

  const { id } = await params;

  const existing = await prisma.contract.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ message: 'Contract not found' }, { status: 404 });
  }

  await prisma.contract.delete({ where: { id } });

  return NextResponse.json({ message: 'Contract deleted' });
}
