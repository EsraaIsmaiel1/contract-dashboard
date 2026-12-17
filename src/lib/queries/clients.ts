'use client';

import {
  keepPreviousData,
  useQuery,
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from '@tanstack/react-query';
import { queryKeys } from './query-keys';

export type ClientListItem = {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  industry: string;
  status: 'active' | 'inactive';
  address: string;
  website: string | null;
  joinedDate: string;
  totalContractValue: number;
  activeContracts: number;
};

export type ClientDetail = ClientListItem & {
  contracts: {
    id: string;
    value: number;
    status: string;
    startDate: string;
    endDate: string;
    description: string;
    createdBy: string;
    createdDate: string;
  }[];
};

export type ClientFormData = {
  name: string;
  contactName: string;
  email: string;
  phone: string;
  industry: string;
  status: string;
  address: string;
  website: string;
};

type ClientFilters = {
  search?: string;
  status?: string;
  industry?: string;
  page?: number;
  pageSize?: number;
};

type ClientsResponse = {
  data: ClientListItem[];
  total: number;
  page: number;
  pageSize: number;
  stats: { totalClients: number; activeClients: number; totalValue: number };
  industries: string[];
};

export type ClientOption = { id: string; name: string };

async function fetchClients(filters: ClientFilters = {}): Promise<ClientsResponse> {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.status) params.set('status', filters.status);
  if (filters.industry) params.set('industry', filters.industry);
  if (filters.page) params.set('page', String(filters.page));
  if (filters.pageSize) params.set('pageSize', String(filters.pageSize));

  const res = await fetch(`/api/clients?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch clients');
  return res.json();
}

async function fetchClientOptions(): Promise<ClientOption[]> {
  const res = await fetch('/api/clients?view=options');
  if (!res.ok) throw new Error('Failed to fetch clients');
  return res.json();
}

async function fetchClient(id: string): Promise<ClientDetail> {
  const res = await fetch(`/api/clients/${id}`);
  if (!res.ok) throw new Error('Failed to fetch client');
  return res.json();
}

async function createClient(data: ClientFormData): Promise<ClientListItem> {
  const res = await fetch('/api/clients', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { message?: string }).message ?? 'Failed to create client');
  }
  return res.json();
}

async function updateClient({
  id,
  data,
}: {
  id: string;
  data: Partial<ClientFormData>;
}): Promise<ClientListItem> {
  const res = await fetch(`/api/clients/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { message?: string }).message ?? 'Failed to update client');
  }
  return res.json();
}

async function deleteClient(id: string): Promise<void> {
  const res = await fetch(`/api/clients/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { message?: string }).message ?? 'Failed to delete client');
  }
}

// --- Query hooks ---

export function useClients(filters?: ClientFilters) {
  return useQuery({
    queryKey: queryKeys.clients.list(filters as Record<string, string>),
    queryFn: () => fetchClients(filters),
    // Keep the cards on screen while the next page or search loads.
    placeholderData: keepPreviousData,
  });
}

export function useClientOptions() {
  return useQuery({
    queryKey: queryKeys.clients.options(),
    queryFn: fetchClientOptions,
  });
}

export function useClient(id: string) {
  return useQuery({
    queryKey: queryKeys.clients.detail(id),
    queryFn: () => fetchClient(id),
    enabled: !!id,
  });
}

// --- Mutation hooks ---

export function useCreateClient(
  options?: UseMutationOptions<ClientListItem, Error, ClientFormData>,
) {
  const qc = useQueryClient();
  return useMutation({
    ...options,
    mutationFn: createClient,
    onSuccess: (data, variables, onMutateResult, context) => {
      qc.invalidateQueries({ queryKey: queryKeys.clients.all });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

export function useUpdateClient(
  options?: UseMutationOptions<
    ClientListItem,
    Error,
    { id: string; data: Partial<ClientFormData> }
  >,
) {
  const qc = useQueryClient();
  return useMutation({
    ...options,
    mutationFn: updateClient,
    onSuccess: (data, variables, onMutateResult, context) => {
      qc.invalidateQueries({ queryKey: queryKeys.clients.all });
      qc.invalidateQueries({ queryKey: queryKeys.clients.detail(variables.id) });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

export function useDeleteClient(options?: UseMutationOptions<void, Error, string>) {
  const qc = useQueryClient();
  return useMutation({
    ...options,
    mutationFn: deleteClient,
    onSuccess: (data, variables, onMutateResult, context) => {
      qc.invalidateQueries({ queryKey: queryKeys.clients.all });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
