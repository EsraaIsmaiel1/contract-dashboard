export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    currentUser: () => [...queryKeys.auth.all, 'currentUser'] as const,
  },
  clients: {
    all: ['clients'] as const,
    list: (filters?: Record<string, string>) =>
      [...queryKeys.clients.all, 'list', filters] as const,
    options: () => [...queryKeys.clients.all, 'options'] as const,
    detail: (id: string) => [...queryKeys.clients.all, 'detail', id] as const,
  },
  contracts: {
    all: ['contracts'] as const,
    list: (filters?: Record<string, string>) =>
      [...queryKeys.contracts.all, 'list', filters] as const,
    detail: (id: string) => [...queryKeys.contracts.all, 'detail', id] as const,
  },
  dashboard: {
    all: ['dashboard'] as const,
    summary: () => [...queryKeys.dashboard.all, 'summary'] as const,
  },
  users: {
    all: ['users'] as const,
    me: () => [...queryKeys.users.all, 'me'] as const,
    preferences: () => [...queryKeys.users.all, 'preferences'] as const,
    list: () => [...queryKeys.users.all, 'list'] as const,
  },
  settings: { all: ['settings'] as const },
  notifications: {
    all: ['notifications'] as const,
    list: () => [...queryKeys.notifications.all, 'list'] as const,
  },
} as const;
