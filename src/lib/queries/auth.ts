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

export type LoginInput = { email: string; password: string; code?: string };

/** The password was right, but this account also needs a code from an authenticator app. */
export class TwoFactorRequiredError extends Error {}

export type User = {
  id: string;
  name: string | null;
  email: string;
  role: string;
  avatarUrl?: string | null;
};

async function loginFetcher(input: LoginInput): Promise<User> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const { message, twoFactorRequired } = data as {
      message?: string;
      twoFactorRequired?: boolean;
    };
    if (twoFactorRequired) throw new TwoFactorRequiredError(message);
    throw new Error(message ?? 'Login failed');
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
  options?: Omit<UseQueryOptions<User | null>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.auth.currentUser(),
    queryFn: currentUserFetcher,
    ...options,
  });
}

async function logoutFetcher(): Promise<void> {
  const res = await fetch('/api/auth/logout', { method: 'POST' });
  if (!res.ok) throw new Error('Logout failed');
}

// --- Mutation hooks ---

export function useLoginMutation(options?: UseMutationOptions<User, Error, LoginInput>) {
  const queryClient = useQueryClient();
  const { onSuccess: userOnSuccess, ...rest } = options ?? {};

  return useMutation({
    ...rest,
    mutationFn: loginFetcher,
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.setQueryData(queryKeys.auth.currentUser(), data);
      userOnSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

export function useLogoutMutation(options?: UseMutationOptions<void, Error, void>) {
  const queryClient = useQueryClient();
  const { onSuccess: userOnSuccess, ...rest } = options ?? {};

  return useMutation({
    ...rest,
    mutationFn: logoutFetcher,
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.setQueryData(queryKeys.auth.currentUser(), null);
      queryClient.clear();
      userOnSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
