'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { TrendingUp, TrendingDown, DollarSign, FileText, Clock, BarChart3 } from 'lucide-react';
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { StatusBadge } from '@/components/StatusBadge';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { EmptyState } from '@/components/EmptyState';
import { useDashboardSummary } from '@/lib/queries/dashboard';
import { useContracts } from '@/lib/queries/contracts';
import { useFormatDate, useTimeZone } from '@/lib/queries/profile';
import { useFormatCurrency } from '@/lib/queries/settings';
import { clickThrough } from '@/lib/clickThrough';

const STATUS_ROWS = [
  { key: 'approved', name: 'Approved', fill: 'var(--chart-2)' },
  { key: 'pending', name: 'Pending', fill: 'var(--chart-3)' },
  { key: 'rejected', name: 'Rejected', fill: 'var(--chart-4)' },
  { key: 'draft', name: 'Draft', fill: 'var(--chart-5)' },
] as const;

export function DashboardPage() {
  const router = useRouter();
  const summaryQuery = useDashboardSummary();
  const { data: recent } = useContracts({ pageSize: 5 });
  const recentContracts = recent?.data ?? [];

  const money = useFormatCurrency();
  const formatCurrency = (value: number) => money(value, { minimumFractionDigits: 0 });

  const formatDate = useFormatDate();

  const timeZone = useTimeZone();
  const currentDate = new Date().toLocaleDateString('en-US', {
    timeZone,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const header = (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
      <p className="text-gray-600 mt-1">{currentDate}</p>
    </div>
  );

  if (summaryQuery.isPending) {
    return (
      <div className="p-6 space-y-6">
        {header}
        <SkeletonLoader type="cards" />
        <SkeletonLoader type="chart" />
      </div>
    );
  }

  if (summaryQuery.isError) {
    return (
      <div className="p-6 space-y-6">
        {header}
        <EmptyState
          type="error"
          title="Couldn't load the dashboard"
          description={summaryQuery.error.message}
          action={{ label: 'Try again', onClick: () => summaryQuery.refetch() }}
        />
      </div>
    );
  }

  const summary = summaryQuery.data;
  const growth = summary.monthlyGrowth;
  const statusData = STATUS_ROWS.map((s) => ({ ...s, value: summary.statusCounts[s.key] }));

  return (
    <div className="p-6 space-y-6">
      {header}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
          <div className="text-2xl font-semibold text-gray-900 mb-1">
            {formatCurrency(summary.totalRevenue)}
          </div>
          <div className="text-sm text-gray-600 mb-2">Total Revenue</div>
          {growth === null ? (
            <div className="text-sm text-gray-500">Approved contract value</div>
          ) : (
            <div className="flex items-center gap-1 text-sm">
              {growth >= 0 ? (
                <TrendingUp className="w-4 h-4 text-green-600" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-600" />
              )}
              <span className={`font-medium ${growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {growth >= 0 ? '+' : ''}
                {growth}%
              </span>
              <span className="text-gray-500">from last month</span>
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="text-2xl font-semibold text-gray-900 mb-1">{summary.activeContracts}</div>
          <div className="text-sm text-gray-600 mb-2">Active Contracts</div>
          <div className="text-sm text-gray-500">Currently in progress</div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
          </div>
          <div className="text-2xl font-semibold text-gray-900 mb-1">{summary.pendingApproval}</div>
          <div className="text-sm text-gray-600 mb-2">Pending Approval</div>
          <div className="text-sm text-gray-500">Awaiting review</div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="text-2xl font-semibold text-gray-900 mb-1">
            {formatCurrency(summary.currentMonth.revenue)}
          </div>
          <div className="text-sm text-gray-600 mb-2">Monthly Revenue</div>
          <div className="text-sm text-gray-500">{summary.currentMonth.label}</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Revenue Overview</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={summary.revenueByMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" stroke="var(--muted-foreground)" />
              <YAxis
                stroke="var(--muted-foreground)"
                allowDecimals={false}
                domain={[0, (max: number) => Math.max(max, 1000)]}
                tickFormatter={(value: number) => money(value, { notation: 'compact' })}
              />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value ?? 0))}
                contentStyle={{
                  backgroundColor: 'var(--popover)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                }}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="var(--chart-1)"
                strokeWidth={2}
                dot={{ fill: 'var(--chart-1)', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Status Breakdown */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Contract Status</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData.filter((s) => s.value > 0)}
                cx="50%"
                cy="50%"
                labelLine={false}
                // Count only: the names are in the legend below, and long labels get clipped.
                label={({ value }) => value}
                outerRadius="60%"
                dataKey="value"
              >
                {statusData
                  .filter((s) => s.value > 0)
                  .map((entry) => (
                    <Cell key={entry.key} fill={entry.fill} />
                  ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {statusData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.fill }} />
                  <span className="text-gray-700">{item.name}</span>
                </div>
                <span className="font-medium text-gray-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Contracts */}
      <div className="bg-white border border-gray-200 rounded-xl">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Recent Contracts</h2>
          <Link
            href="/dashboard/contracts"
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
          >
            View all
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Client
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Value
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {recentContracts.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-sm text-gray-500">
                    No contracts yet
                  </td>
                </tr>
              )}
              {recentContracts.map((contract) => (
                <tr
                  key={contract.id}
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={clickThrough(() => router.push(`/dashboard/contracts/${contract.id}`))}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                    <Link href={`/dashboard/contracts/${contract.id}`}>{contract.clientName}</Link>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                    {formatCurrency(contract.value)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={contract.status} size="sm" />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                    {formatDate(contract.createdDate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
