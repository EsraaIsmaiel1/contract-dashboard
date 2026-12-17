import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, forbiddenResponse } from '@/lib/requireAuth';
import { Prisma } from '@prisma/client';
import { parsePaging } from '@/lib/paging';

export async function GET(req: NextRequest) {
  const [user, errorRes] = await requireAuth();
  if (errorRes) return errorRes;

  const url = req.nextUrl;

  // The contract form's client dropdown needs every client, but only id and name.
  if (url.searchParams.get('view') === 'options') {
    const options = await prisma.client.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(options);
  }

  const { page, pageSize, skip, take } = parsePaging(url.searchParams);
  const search = url.searchParams.get('search') ?? '';
  const status = url.searchParams.get('status');
  const industry = url.searchParams.get('industry');

  const where: Prisma.ClientWhereInput = {};

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { contactName: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (status && status !== 'all') {
    where.status = status.toUpperCase() as 'ACTIVE' | 'INACTIVE';
  }

  if (industry && industry !== 'all') {
    where.industry = industry;
  }

  // Stats and industries cover all clients, not just the filtered page.
  const [clients, total, totalClients, activeClients, valueSum, industryRows] = await Promise.all([
    prisma.client.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take,
      include: {
        contracts: {
          select: { value: true, status: true },
        },
      },
    }),
    prisma.client.count({ where }),
    prisma.client.count(),
    prisma.client.count({ where: { status: 'ACTIVE' } }),
    prisma.contract.aggregate({ _sum: { value: true } }),
    prisma.client.findMany({
      distinct: ['industry'],
      select: { industry: true },
      orderBy: { industry: 'asc' },
    }),
  ]);

  const data = clients.map((c) => ({
    id: c.id,
    name: c.name,
    contactName: c.contactName,
    email: c.email,
    phone: c.phone,
    industry: c.industry,
    status: c.status.toLowerCase(),
    address: c.address,
    website: c.website,
    joinedDate: c.createdAt.toISOString(),
    totalContractValue: c.contracts.reduce((sum, ct) => sum + ct.value, 0),
    activeContracts: c.contracts.filter((ct) => ct.status === 'APPROVED').length,
  }));

  void user;
  return NextResponse.json({
    data,
    total,
    page,
    pageSize,
    stats: {
      totalClients,
      activeClients,
      totalValue: valueSum._sum.value ?? 0,
    },
    industries: industryRows.map((r) => r.industry),
  });
}

export async function POST(req: Request) {
  const [user, errorRes] = await requireAuth();
  if (errorRes) return errorRes;

  if (user.role === 'VIEWER') return forbiddenResponse();

  const body = await req.json();
  const { name, contactName, email, phone, industry, status, address, website } = body as Record<
    string,
    string
  >;

  if (!name || !contactName || !email || !phone || !industry || !address) {
    return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
  }

  const client = await prisma.client.create({
    data: {
      name,
      contactName,
      email,
      phone,
      industry,
      status: (status?.toUpperCase() ?? 'ACTIVE') as 'ACTIVE' | 'INACTIVE',
      address,
      website: website || null,
    },
  });

  return NextResponse.json(
    {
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
      totalContractValue: 0,
      activeContracts: 0,
    },
    { status: 201 },
  );
}
