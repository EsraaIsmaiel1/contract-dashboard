'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from './query-keys';
import { formatCurrency, type Currency } from '@/lib/currency';

type Settings = { currency: Currency };

async function request(init?: RequestInit): Promise<Settings> {
  const res = await fetch('/api/settings', {
    ...init,
    headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { message?: string }).message ?? 'Request failed');
  return data as Settings;
}

export function useSettings() {
  return useQuery({ queryKey: queryKeys.settings.all, queryFn: () => request() });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Settings) => request({ method: 'PATCH', body: JSON.stringify(data) }),
    onSuccess: (settings) => qc.setQueryData(queryKeys.settings.all, settings),
  });
}

/** Money formatter in the company currency. Shows a dash until the currency is known. */
export function useFormatCurrency() {
  const { data } = useSettings();
  return (value: number, options?: Intl.NumberFormatOptions) =>
    data ? formatCurrency(value, data.currency, options) : '—';
}
