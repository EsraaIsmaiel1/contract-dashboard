'use client';

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from '@tanstack/react-query';
import { queryKeys } from './query-keys';

// --- Fetchers (pure async functions, easy to test and reuse) ---

export type LoginInput = { email: string; password: string };

export type User = {
  id: string;
  name: string | null;
  email: string;
  role: string;
};

async function loginFetcher(input: LoginInput): Promise<User> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { message?: string }).message ?? 'Login failed');
  }
  return res.json();
}

async function currentUserFetcher(): Promise<User | null> {
  const res = await fetch('/api/auth/me');
  if (res.status === 401) return null;
  if (!res.ok) throw new Error('Failed to fetch user');
  return res.json();
}

// --- Query hooks ---

export function useCurrentUser(
  options?: Omit<UseQueryOptions<User | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.auth.currentUser(),
    queryFn: currentUserFetcher,
    ...options,
  });
}

// --- Mutation hooks ---

export function useLoginMutation(
  options?: UseMutationOptions<User, Error, LoginInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginFetcher,
    onSuccess: (data, variables, context) => {
      queryClient.setQueryData(queryKeys.auth.currentUser(), data);
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}
