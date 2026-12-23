'use client';

import {
  keepPreviousData,
  useQuery,
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from '@tanstack/react-query';
import { queryKeys } from './query-keys';

export type ContractStatus = 'approved' | 'pending' | 'rejected' | 'draft';

export type ContractListItem = {
  id: string;
  clientName: string;
  clientId: string;
  value: number;
  status: ContractStatus;
  createdDate: string;
  createdBy: string;
  createdById: string;
  startDate: string;
  endDate: string;
  description: string;
};

export type ContractDetail = ContractListItem & {
  activities: {
    id: string;
    action: string;
    description: string;
    user: string;
    timestamp: string;
  }[];
};

export type ContractFormInput = {
  clientId: string;
  value: number;
  status: string;
  startDate: string;
  endDate: string;
  description: string;
};

type ContractFilters = {
  search?: string;
  status?: string;
  clientId?: string;
  page?: number;
  pageSize?: number;
};

type ContractsResponse = {
  data: ContractListItem[];
  total: number;
  page: number;
  pageSize: number;
};

async function fetchContracts(filters: ContractFilters = {}): Promise<ContractsResponse> {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.status) params.set('status', filters.status);
  if (filters.clientId) params.set('clientId', filters.clientId);
  if (filters.page) params.set('page', String(filters.page));
  if (filters.pageSize) params.set('pageSize', String(filters.pageSize));

  const res = await fetch(`/api/contracts?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch contracts');
  return res.json();
}

async function fetchContract(id: string): Promise<ContractDetail> {
  const res = await fetch(`/api/contracts/${id}`);
  if (!res.ok) throw new Error('Failed to fetch contract');
  return res.json();
}

async function createContract(data: ContractFormInput): Promise<ContractListItem> {
  const res = await fetch('/api/contracts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { message?: string }).message ?? 'Failed to create contract');
  }
  return res.json();
}

async function updateContract({
  id,
  data,
}: {
  id: string;
  data: Partial<ContractFormInput>;
}): Promise<ContractListItem> {
  const res = await fetch(`/api/contracts/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { message?: string }).message ?? 'Failed to update contract');
  }
  return res.json();
}

async function deleteContract(id: string): Promise<void> {
  const res = await fetch(`/api/contracts/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { message?: string }).message ?? 'Failed to delete contract');
  }
}

// --- Query hooks ---

export function useContracts(filters?: ContractFilters) {
  return useQuery({
    queryKey: queryKeys.contracts.list(filters as Record<string, string>),
    queryFn: () => fetchContracts(filters),
    // Keep the table on screen while the next page or search loads.
    placeholderData: keepPreviousData,
  });
}

export function useContract(id: string) {
  return useQuery({
    queryKey: queryKeys.contracts.detail(id),
    queryFn: () => fetchContract(id),
    enabled: !!id,
  });
}

// --- Mutation hooks ---

export function useCreateContract(
  options?: UseMutationOptions<ContractListItem, Error, ContractFormInput>,
) {
  const qc = useQueryClient();
  return useMutation({
    ...options,
    mutationFn: createContract,
    onSuccess: (data, variables, onMutateResult, context) => {
      qc.invalidateQueries({ queryKey: queryKeys.contracts.all });
      qc.invalidateQueries({ queryKey: queryKeys.clients.all });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

export function useUpdateContract(
  options?: UseMutationOptions<
    ContractListItem,
    Error,
    { id: string; data: Partial<ContractFormInput> }
  >,
) {
  const qc = useQueryClient();
  return useMutation({
    ...options,
    mutationFn: updateContract,
    onSettled: (data, error, variables, onMutateResult, context) => {
      qc.invalidateQueries({ queryKey: queryKeys.contracts.all });
      qc.invalidateQueries({
        queryKey: queryKeys.contracts.detail(variables.id),
      });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      options?.onSettled?.(data, error, variables, onMutateResult, context);
    },
  });
}

export function useDeleteContract(options?: UseMutationOptions<void, Error, string>) {
  const qc = useQueryClient();
  return useMutation({
    ...options,
    mutationFn: deleteContract,
    onSettled: (data, error, variables, onMutateResult, context) => {
      qc.invalidateQueries({ queryKey: queryKeys.contracts.all });
      qc.invalidateQueries({ queryKey: queryKeys.clients.all });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      options?.onSettled?.(data, error, variables, onMutateResult, context);
    },
  });
}
