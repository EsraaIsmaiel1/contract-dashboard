import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/requireAuth';
import { buildDashboardSummary } from '@/lib/dashboard';

export async function GET() {
  const [, errorRes] = await requireAuth();
  if (errorRes) return errorRes;

  // shortcut: aggregates in JS over all contracts; move to SQL (groupBy/date_trunc) if this grows to many thousands.
  const contracts = await prisma.contract.findMany({
    select: { status: true, value: true, startDate: true, endDate: true },
  });

  return NextResponse.json(buildDashboardSummary(contracts));
}
