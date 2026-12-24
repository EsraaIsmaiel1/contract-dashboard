'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from './query-keys';
import type { PreferencesUpdate, ProfileUpdate } from '@/lib/validations/profile';
import { formatDate, resolveTimeZone } from '@/lib/formatDate';

export type Profile = {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'sales' | 'viewer';
  phone: string | null;
  location: string | null;
  bio: string | null;
  avatarUrl: string | null;
  createdAt: string;
  stats: { contractsCreated: number; approvedContracts: number; totalValue: number };
  activities: {
    id: string;
    action: string;
    description: string;
    createdAt: string;
    contractId: string;
  }[];
};

export type Preferences = Required<PreferencesUpdate>;

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { message?: string }).message ?? 'Request failed');
  return data as T;
}

export function useProfile() {
  return useQuery({
    queryKey: queryKeys.users.me(),
    queryFn: () => request<Profile>('/api/profile'),
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ProfileUpdate) =>
      request<Profile>('/api/profile', { method: 'PATCH', body: JSON.stringify(data) }),
    onSuccess: (profile) => {
      qc.setQueryData(queryKeys.users.me(), profile);
      // The top bar shows the name and email from the auth query.
      qc.invalidateQueries({ queryKey: queryKeys.auth.currentUser() });
    },
  });
}

export function usePreferences() {
  return useQuery({
    queryKey: queryKeys.users.preferences(),
    queryFn: () => request<Preferences>('/api/profile/preferences'),
  });
}

export function useUpdatePreferences() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: PreferencesUpdate) =>
      request<Preferences>('/api/profile/preferences', {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    onSuccess: (prefs) => qc.setQueryData(queryKeys.users.preferences(), prefs),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      request<{ message: string }>('/api/profile/password', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  });
}

/**
 * Date formatter that follows the user's dateFormat and timezone preferences.
 * Use { dateOnly: true } for calendar dates (contract start/end) so the day never shifts.
 */
export function useFormatDate() {
  const { data } = usePreferences();
  return (value: string | Date, { dateOnly = false } = {}) =>
    formatDate(value, data?.dateFormat, dateOnly ? 'UTC' : resolveTimeZone(data?.timezone));
}

/** The user's timezone for Intl formatting; undefined means the device's own. */
export function useTimeZone() {
  const { data } = usePreferences();
  return resolveTimeZone(data?.timezone);
}
