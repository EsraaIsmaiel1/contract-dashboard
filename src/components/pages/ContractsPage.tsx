'use client';

import { useDeferredValue, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, Filter, Eye, Edit, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { ContractModal, type ContractFormData } from '@/components/ContractModal';
import { EmptyState } from '@/components/EmptyState';
import { toast } from 'sonner';
import { canDeleteContract, canEdit as canEditRole } from '@/lib/permissions';
import { useCurrentUser } from '@/lib/queries/auth';
import { useFormatDate } from '@/lib/queries/profile';
import {
  useContracts,
  useCreateContract,
  useUpdateContract,
  useDeleteContract,
  type ContractListItem,
  type ContractStatus,
} from '@/lib/queries/contracts';
import { useFormatCurrency } from '@/lib/queries/settings';
import { clickThrough } from '@/lib/clickThrough';

export function ContractsPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ContractStatus | 'all'>('all');
  const [showModal, setShowModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [editingContract, setEditingContract] = useState<ContractListItem | null>(null);
  const itemsPerPage = 6;

  const deferredSearch = useDeferredValue(searchQuery.trim());
  const { data: contractsResponse, isLoading } = useContracts({
    search: deferredSearch || undefined,
    status: statusFilter === 'all' ? undefined : statusFilter,
    page: currentPage,
    pageSize: itemsPerPage,
  });
  const paginatedContracts = contractsResponse?.data ?? [];
  const totalContracts = contractsResponse?.total ?? 0;
  const totalPages = Math.ceil(totalContracts / itemsPerPage);
  // Deleting the last row of the last page leaves us past the end.
  if (totalPages > 0 && currentPage > totalPages) setCurrentPage(totalPages);

  const { data: currentUser } = useCurrentUser();
  const canEdit = canEditRole(currentUser?.role);
  // Approved contracts are locked for everyone but admins.
  const canChange = (status: ContractStatus) =>
    canEdit && (currentUser?.role === 'ADMIN' || status !== 'approved');

  const createMutation = useCreateContract({
    onSuccess: () => toast.success('Contract created successfully'),
    onError: (err) => toast.error(err.message),
  });
  const updateMutation = useUpdateContract({
    onSuccess: () => toast.success('Contract updated successfully'),
    onError: (err) => toast.error(err.message),
  });
  const deleteMutation = useDeleteContract({
    onSuccess: () => toast.success('Contract deleted successfully'),
    onError: (err) => toast.error(err.message),
  });

  const money = useFormatCurrency();
  const formatCurrency = (value: number) => money(value, { minimumFractionDigits: 0 });

  const formatDate = useFormatDate();
  const handleCreateContract = (data: ContractFormData) => {
    createMutation.mutate({
      clientId: data.clientId,
      value: data.value,
      status: data.status,
      startDate: data.startDate,
      endDate: data.endDate,
      description: data.description,
    });
  };

  const handleEditContract = (data: ContractFormData) => {
    if (!editingContract) return;
    updateMutation.mutate({
      id: editingContract.id,
      data: {
        value: data.value,
        status: data.status,
        startDate: data.startDate,
        endDate: data.endDate,
        description: data.description,
      },
    });
    setEditingContract(null);
  };

  const handleDeleteContract = (id: string) => {
    if (confirm('Are you sure you want to delete this contract?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleViewContract = (id: string) => {
    router.push(`/dashboard/contracts/${id}`);
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-gray-500">Loading contracts...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Contracts</h1>
          <p className="text-gray-600 mt-1">Manage all your contracts in one place</p>
        </div>
        {canEdit && (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            New Contract
          </button>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by client name or description..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as ContractStatus | 'all');
                setCurrentPage(1);
              }}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none bg-white"
            >
              <option value="all">All Status</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          Showing {paginatedContracts.length} of {totalContracts} contracts
        </div>
      </div>

      {paginatedContracts.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl">
          <EmptyState
            type="no-results"
            title="No contracts found"
            description="Try adjusting your search or filter criteria"
            action={{
              label: 'Clear filters',
              onClick: () => {
                setSearchQuery('');
                setStatusFilter('all');
                setCurrentPage(1);
              },
            }}
          />
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Client
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Value
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {paginatedContracts.map((contract) => (
                  <tr
                    key={contract.id}
                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={clickThrough(() => handleViewContract(contract.id))}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="font-medium text-gray-900">{contract.clientName}</div>
                        <div className="text-sm text-gray-500">Created by {contract.createdBy}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                      {formatCurrency(contract.value)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={contract.status} size="sm" />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                      {formatDate(contract.createdDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleViewContract(contract.id)}
                          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          title="View details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {canChange(contract.status) && (
                          <>
                            <button
                              onClick={() => {
                                setEditingContract(contract);
                                setShowModal(true);
                              }}
                              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                              title="Edit contract"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            {canDeleteContract(currentUser, contract.createdById) && (
                              <button
                                onClick={() => handleDeleteContract(contract.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete contract"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Page {currentPage} of {totalPages}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <ContractModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingContract(null);
        }}
        onSubmit={editingContract ? handleEditContract : handleCreateContract}
        initialData={
          editingContract
            ? {
                clientId: editingContract.clientId,
                clientName: editingContract.clientName,
                value: editingContract.value,
                status: editingContract.status,
                startDate: editingContract.startDate.split('T')[0],
                endDate: editingContract.endDate.split('T')[0],
                description: editingContract.description,
              }
            : undefined
        }
        mode={editingContract ? 'edit' : 'create'}
      />
    </div>
  );
}
