'use client';

import { useQuery } from '@tanstack/react-query';
import { queryKeys } from './query-keys';
import type { DashboardSummary } from '@/lib/dashboard';

async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const res = await fetch('/api/dashboard');
  if (!res.ok) throw new Error('Failed to load dashboard');
  return res.json();
}

export function useDashboardSummary() {
  return useQuery({
    queryKey: queryKeys.dashboard.summary(),
    queryFn: fetchDashboardSummary,
  });
}
