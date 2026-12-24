export type ContractStatusKey = 'approved' | 'pending' | 'rejected' | 'draft';

export type DashboardContract = {
  status: string; // Prisma enum value, e.g. 'APPROVED'
  value: number;
  startDate: Date;
  endDate: Date;
};

export type DashboardSummary = {
  totalRevenue: number;
  activeContracts: number;
  pendingApproval: number;
  currentMonth: { label: string; revenue: number };
  /** % change vs the previous month; null when the previous month had no revenue */
  monthlyGrowth: number | null;
  revenueByMonth: { month: string; revenue: number }[];
  statusCounts: Record<ContractStatusKey, number>;
};

const MONTHS_SHOWN = 12;

const monthKey = (d: Date) => `${d.getUTCFullYear()}-${d.getUTCMonth()}`;

/**
 * Revenue = value of APPROVED contracts, attributed to the month they start.
 * Months are calendar months in UTC so the result doesn't depend on the server's timezone.
 */
export function buildDashboardSummary(
  contracts: DashboardContract[],
  now = new Date(),
): DashboardSummary {
  const statusCounts: Record<ContractStatusKey, number> = {
    approved: 0,
    pending: 0,
    rejected: 0,
    draft: 0,
  };
  const revenueByKey = new Map<string, number>();
  let totalRevenue = 0;
  let activeContracts = 0;

  for (const c of contracts) {
    const status = c.status.toLowerCase() as ContractStatusKey;
    if (status in statusCounts) statusCounts[status]++;
    if (status !== 'approved') continue;

    totalRevenue += c.value;
    const key = monthKey(c.startDate);
    revenueByKey.set(key, (revenueByKey.get(key) ?? 0) + c.value);
    if (c.startDate <= now && now <= c.endDate) activeContracts++;
  }

  const revenueByMonth = Array.from({ length: MONTHS_SHOWN }, (_, i) => {
    const d = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (MONTHS_SHOWN - 1 - i), 1),
    );
    return {
      month: d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }),
      revenue: revenueByKey.get(monthKey(d)) ?? 0,
    };
  });

  const current = revenueByMonth[MONTHS_SHOWN - 1].revenue;
  const previous = revenueByMonth[MONTHS_SHOWN - 2].revenue;

  return {
    totalRevenue,
    activeContracts,
    pendingApproval: statusCounts.pending,
    currentMonth: {
      label: now.toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
      revenue: current,
    },
    monthlyGrowth:
      previous === 0 ? null : Math.round(((current - previous) / previous) * 1000) / 10,
    revenueByMonth,
    statusCounts,
  };
}
