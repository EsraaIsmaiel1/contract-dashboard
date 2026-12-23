import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAuth, forbiddenResponse } from '@/lib/requireAuth';
import { notify, notifyAdminsOfPending } from '@/lib/notify';
import { canDeleteContract, contractPermissionError } from '@/lib/permissions';

type Params = { params: Promise<{ id: string }> };

// The write is filtered on the status that was checked, so an approval that lands in between
// makes Prisma report "no row" instead of being overwritten.
function nullIfChanged(e: unknown) {
  if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2025') return null;
  throw e;
}

const changedResponse = () =>
  NextResponse.json(
    { message: 'This contract just changed. Reload and try again.' },
    { status: 409 },
  );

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
    createdById: contract.createdById,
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

  const nextStatus = typeof status === 'string' && status ? status.toUpperCase() : undefined;
  const denied = contractPermissionError(user.role, existing.status, nextStatus);
  if (denied) return forbiddenResponse(denied);

  if (clientId && typeof clientId === 'string') {
    const clientExists = await prisma.client.findUnique({ where: { id: clientId } });
    if (!clientExists) {
      return NextResponse.json({ message: 'Client not found' }, { status: 404 });
    }
  }

  const statusChanged =
    status && typeof status === 'string' && status.toUpperCase() !== existing.status;

  const update = prisma.contract.update({
    where: { id, status: existing.status },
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
  const contract = await update.catch(nullIfChanged);
  if (!contract) return changedResponse();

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

  // Tell the contract's owner when someone else changes it.
  if (existing.createdById !== user.id) {
    await notify(
      [existing.createdById],
      statusChanged
        ? `${user.name} changed the ${contract.client.name} contract to ${contract.status.toLowerCase()}`
        : `${user.name} edited the ${contract.client.name} contract`,
    );
  }
  if (statusChanged && contract.status === 'PENDING') {
    await notifyAdminsOfPending(user, contract.client.name);
  }

  return NextResponse.json({
    id: contract.id,
    clientName: contract.client.name,
    clientId: contract.clientId,
    value: contract.value,
    status: contract.status.toLowerCase(),
    createdDate: contract.createdAt.toISOString(),
    createdBy: contract.createdBy.name,
    createdById: contract.createdById,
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

  const denied = contractPermissionError(user.role, existing.status);
  if (denied) return forbiddenResponse(denied);
  if (!canDeleteContract(user, existing.createdById)) {
    return forbiddenResponse('You can only delete your own contracts');
  }

  const deleted = await prisma.contract
    .delete({ where: { id, status: existing.status } })
    .catch(nullIfChanged);
  if (deleted === null) return changedResponse();

  return NextResponse.json({ message: 'Contract deleted' });
}
