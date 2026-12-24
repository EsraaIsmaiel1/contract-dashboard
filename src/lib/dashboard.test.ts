import { describe, expect, it } from 'vitest';
import { buildDashboardSummary, type DashboardContract } from './dashboard';

const NOW = new Date('2026-12-09T12:00:00Z');

const c = (
  status: string,
  value: number,
  start: string,
  end = '2027-12-31',
): DashboardContract => ({
  status,
  value,
  startDate: new Date(`${start}T00:00:00Z`),
  endDate: new Date(`${end}T00:00:00Z`),
});

describe('buildDashboardSummary', () => {
  it('returns zeros and twelve empty months for no contracts', () => {
    const s = buildDashboardSummary([], NOW);
    expect(s.totalRevenue).toBe(0);
    expect(s.activeContracts).toBe(0);
    expect(s.monthlyGrowth).toBeNull();
    expect(s.revenueByMonth.map((m) => m.month)).toEqual([
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ]);
    expect(s.revenueByMonth.every((m) => m.revenue === 0)).toBe(true);
    expect(s.currentMonth.label).toBe('December 2026');
  });

  it('counts only approved contracts as revenue', () => {
    const s = buildDashboardSummary(
      [
        c('APPROVED', 100, '2026-12-01'),
        c('PENDING', 999, '2026-12-01'),
        c('REJECTED', 999, '2026-12-01'),
        c('DRAFT', 999, '2026-12-01'),
      ],
      NOW,
    );
    expect(s.totalRevenue).toBe(100);
    expect(s.currentMonth.revenue).toBe(100);
    expect(s.statusCounts).toEqual({ approved: 1, pending: 1, rejected: 1, draft: 1 });
    expect(s.pendingApproval).toBe(1);
  });

  it('active means approved and running today', () => {
    const s = buildDashboardSummary(
      [
        c('APPROVED', 1, '2026-01-01', '2027-01-01'), // running
        c('APPROVED', 1, '2025-01-01', '2026-06-30'), // ended
        c('APPROVED', 1, '2027-02-01', '2028-01-01'), // not started
        c('PENDING', 1, '2026-01-01', '2027-01-01'), // not approved
      ],
      NOW,
    );
    expect(s.activeContracts).toBe(1);
  });

  it('buckets revenue by start month and computes growth vs last month', () => {
    const s = buildDashboardSummary(
      [
        c('APPROVED', 200, '2026-11-15'),
        c('APPROVED', 250, '2026-12-03'),
        c('APPROVED', 50, '2026-12-30'),
        c('APPROVED', 400, '2025-01-01'), // older than the chart window: total only
      ],
      NOW,
    );
    expect(s.revenueByMonth.at(-2)).toEqual({ month: 'Nov', revenue: 200 });
    expect(s.revenueByMonth.at(-1)).toEqual({ month: 'Dec', revenue: 300 });
    expect(s.monthlyGrowth).toBe(50);
    expect(s.totalRevenue).toBe(900);
  });

  it('charts a contract that started earlier in the year', () => {
    const s = buildDashboardSummary([c('APPROVED', 500, '2026-02-01')], NOW);
    expect(s.revenueByMonth.find((m) => m.month === 'Feb')?.revenue).toBe(500);
  });

  it('crosses the year boundary in January', () => {
    const s = buildDashboardSummary([c('APPROVED', 10, '2025-12-10')], new Date('2026-01-05Z'));
    expect(s.revenueByMonth.map((m) => m.month)).toEqual([
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
      'Jan',
    ]);
    expect(s.revenueByMonth.at(-2)?.revenue).toBe(10);
    expect(s.monthlyGrowth).toBe(-100);
  });
});
