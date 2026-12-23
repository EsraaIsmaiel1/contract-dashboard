import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, forbiddenResponse } from '@/lib/requireAuth';
import { Prisma } from '@prisma/client';
import { parsePaging } from '@/lib/paging';
import { notifyAdminsOfPending } from '@/lib/notify';
import { contractPermissionError } from '@/lib/permissions';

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
  if (user.role === 'VIEWER') return forbiddenResponse();

  const body = await req.json();
  const { clientId, value, status, startDate, endDate, description } = body as {
    clientId?: string;
    value?: number;
    status?: string;
    startDate?: string;
    endDate?: string;
    description?: string;
  };

  if (!clientId || value == null || !startDate || !endDate || !description) {
    return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
  }

  const denied = contractPermissionError(user.role, null, status?.toUpperCase());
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
      status: (status?.toUpperCase() ?? 'DRAFT') as 'APPROVED' | 'PENDING' | 'REJECTED' | 'DRAFT',
      startDate: new Date(startDate),
      endDate: new Date(endDate),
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
    await notifyAdminsOfPending(user, contract.client.name);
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
