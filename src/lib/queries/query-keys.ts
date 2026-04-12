/**
 * Central query key factory for TanStack Query.
 * Use these keys in hooks and when invalidating cache so keys stay in sync.
 */
export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    currentUser: () => [...queryKeys.auth.all, 'currentUser'] as const,
  },
  // Add more domains as your app grows, e.g.:
  // contracts: { all: ['contracts'], list: () => [...], detail: (id: string) => [...] },
} as const;
