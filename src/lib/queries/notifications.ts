'use client';

import { useQuery } from '@tanstack/react-query';
import { queryKeys } from './query-keys';

export type Notification = {
  id: string;
  text: string;
  read: boolean;
  createdAt: string;
};

async function fetchNotifications(): Promise<Notification[]> {
  const res = await fetch('/api/notifications');
  if (res.status === 401) return [];
  if (!res.ok) throw new Error('Failed to fetch notifications');
  return res.json();
}

export function useNotifications() {
  return useQuery({
    queryKey: queryKeys.notifications.list(),
    queryFn: fetchNotifications,
  });
}
