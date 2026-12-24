import { canEdit } from '@/lib/permissions';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, forbiddenResponse } from '@/lib/requireAuth';
import { clientUpdateSchema } from '@/lib/validations/records';

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const [user, errorRes] = await requireAuth();
  if (errorRes) return errorRes;

  const { id } = await params;

  const client = await prisma.client.findUnique({
    where: { id },
    include: {
      contracts: {
        include: { createdBy: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!client) {
    return NextResponse.json({ message: 'Client not found' }, { status: 404 });
  }

  void user;
  return NextResponse.json({
    id: client.id,
    name: client.name,
    contactName: client.contactName,
    email: client.email,
    phone: client.phone,
    industry: client.industry,
    status: client.status.toLowerCase(),
    address: client.address,
    website: client.website,
    joinedDate: client.createdAt.toISOString(),
    totalContractValue: client.contracts.reduce((sum, ct) => sum + ct.value, 0),
    activeContracts: client.contracts.filter((ct) => ct.status === 'APPROVED').length,
    contracts: client.contracts.map((ct) => ({
      id: ct.id,
      value: ct.value,
      status: ct.status.toLowerCase(),
      startDate: ct.startDate.toISOString(),
      endDate: ct.endDate.toISOString(),
      description: ct.description,
      createdBy: ct.createdBy.name,
      createdDate: ct.createdAt.toISOString(),
    })),
  });
}

export async function PATCH(req: Request, { params }: Params) {
  const [user, errorRes] = await requireAuth();
  if (errorRes) return errorRes;
  if (!canEdit(user.role)) return forbiddenResponse();

  const { id } = await params;
  const parsed = clientUpdateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0].message }, { status: 400 });
  }

  const client = await prisma.client.update({ where: { id }, data: parsed.data });

  return NextResponse.json({
    id: client.id,
    name: client.name,
    contactName: client.contactName,
    email: client.email,
    phone: client.phone,
    industry: client.industry,
    status: client.status.toLowerCase(),
    address: client.address,
    website: client.website,
    joinedDate: client.createdAt.toISOString(),
  });
}

export async function DELETE(_req: Request, { params }: Params) {
  const [user, errorRes] = await requireAuth();
  if (errorRes) return errorRes;
  if (!canEdit(user.role)) return forbiddenResponse();

  const { id } = await params;

  const contractCount = await prisma.contract.count({
    where: { clientId: id },
  });

  if (contractCount > 0) {
    return NextResponse.json(
      { message: 'Cannot delete a client with existing contracts' },
      { status: 409 },
    );
  }

  await prisma.client.delete({ where: { id } });

  return NextResponse.json({ message: 'Client deleted' });
}
