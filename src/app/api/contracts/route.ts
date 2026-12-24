import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, forbiddenResponse } from '@/lib/requireAuth';
import { contractCreateSchema, dateOrderError } from '@/lib/validations/records';
import { Prisma } from '@prisma/client';
import { parsePaging } from '@/lib/paging';
import { notifyAdminsOfPending } from '@/lib/notify';
import { canEdit, contractPermissionError } from '@/lib/permissions';

export async function GET(req: NextRequest) {
  const [user, errorRes] = await requireAuth();
  if (errorRes) return errorRes;

  const url = req.nextUrl;
  const search = url.searchParams.get('search') ?? '';
  const status = url.searchParams.get('status');
  const clientId = url.searchParams.get('clientId');
  const { page, pageSize, skip, take } = parsePaging(url.searchParams);

  const where: Prisma.ContractWhereInput = {};

  if (search) {
    where.OR = [
      { description: { contains: search, mode: 'insensitive' } },
      { client: { name: { contains: search, mode: 'insensitive' } } },
    ];
  }

  if (status && status !== 'all') {
    where.status = status.toUpperCase() as Prisma.EnumContractStatusFilter;
  }

  if (clientId) {
    where.clientId = clientId;
  }

  const [contracts, total] = await Promise.all([
    prisma.contract.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take,
      include: {
        client: { select: { name: true } },
        createdBy: { select: { name: true } },
      },
    }),
    prisma.contract.count({ where }),
  ]);

  void user;
  return NextResponse.json({
    data: contracts.map((c) => ({
      id: c.id,
      clientName: c.client.name,
      clientId: c.clientId,
      value: c.value,
      status: c.status.toLowerCase(),
      createdDate: c.createdAt.toISOString(),
      createdBy: c.createdBy.name,
      createdById: c.createdById,
      startDate: c.startDate.toISOString(),
      endDate: c.endDate.toISOString(),
      description: c.description,
    })),
    total,
    page,
    pageSize,
  });
}

export async function POST(req: Request) {
  const [user, errorRes] = await requireAuth();
  if (errorRes) return errorRes;
  if (!canEdit(user.role)) return forbiddenResponse();

  const parsed = contractCreateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0].message }, { status: 400 });
  }
  const { clientId, value, status = 'DRAFT', startDate, endDate, description } = parsed.data;
  const dateError = dateOrderError(startDate, endDate);
  if (dateError) return NextResponse.json({ message: dateError }, { status: 400 });

  const denied = contractPermissionError(user.role, null, status);
  if (denied) return forbiddenResponse(denied);

  const clientExists = await prisma.client.findUnique({
    where: { id: clientId },
  });
  if (!clientExists) {
    return NextResponse.json({ message: 'Client not found' }, { status: 404 });
  }

  const contract = await prisma.contract.create({
    data: {
      clientId,
      value,
      status,
      startDate,
      endDate,
      description,
      createdById: user.id,
    },
    include: {
      client: { select: { name: true } },
      createdBy: { select: { name: true } },
    },
  });

  await prisma.contractActivity.create({
    data: {
      action: 'Contract Created',
      description: `Contract created for ${contract.client.name}`,
      contractId: contract.id,
      userId: user.id,
    },
  });

  if (contract.status === 'PENDING') {
    await notifyAdminsOfPending(user, contract.client.name, contract.id);
  }

  return NextResponse.json(
    {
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
    },
    { status: 201 },
  );
}
