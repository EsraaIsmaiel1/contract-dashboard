'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Edit, Calendar, DollarSign, User, Clock } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { ContractModal, type ContractFormData } from '@/components/ContractModal';
import { toast } from 'sonner';
import { canEdit as canEditRole } from '@/lib/permissions';
import { useFormatDate } from '@/lib/queries/profile';
import { useContract, useUpdateContract } from '@/lib/queries/contracts';
import { useCurrentUser } from '@/lib/queries/auth';
import { useFormatCurrency } from '@/lib/queries/settings';

export function ContractDetailsPage() {
  const params = useParams();
  const formatDate = useFormatDate();
  const id = params.id as string;
  const router = useRouter();
  const [showEditModal, setShowEditModal] = useState(false);

  const { data: contract, isLoading } = useContract(id);
  const { data: currentUser } = useCurrentUser();
  const updateMutation = useUpdateContract({
    onSuccess: () => toast.success('Contract updated successfully'),
    onError: (err) => toast.error(err.message),
  });

  const money = useFormatCurrency();

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-gray-500">Loading contract...</div>
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="p-6">
        <EmptyState
          type="error"
          title="Contract not found"
          description="The contract you're looking for doesn't exist or has been removed."
          action={{
            label: 'Back to Contracts',
            onClick: () => router.push('/dashboard/contracts'),
          }}
        />
      </div>
    );
  }

  const formatCurrency = (value: number) => money(value, { minimumFractionDigits: 0 });

  const formatTimeAgo = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return 'Yesterday';
    return `${diffInDays} days ago`;
  };

  const isLocked = contract.status === 'approved' && currentUser?.role !== 'ADMIN';
  const canEdit = canEditRole(currentUser?.role) && !isLocked;

  const handleEditSubmit = (data: ContractFormData) => {
    updateMutation.mutate({
      id: contract.id,
      data: {
        value: data.value,
        status: data.status,
        startDate: data.startDate,
        endDate: data.endDate,
        description: data.description,
      },
    });
  };

  const activities = contract.activities ?? [];

  return (
    <div className="p-6 space-y-6">
      <button
        onClick={() => router.push('/dashboard/contracts')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Contracts
      </button>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-semibold text-gray-900">{contract.clientName}</h1>
              <StatusBadge status={contract.status} size="lg" />
            </div>
            <p className="text-gray-600">{contract.description}</p>
          </div>
          {canEdit && (
            <button
              onClick={() => setShowEditModal(true)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Edit className="w-4 h-4" />
              Edit Contract
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <User className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <div className="text-sm text-gray-600 mb-1">Client</div>
              <Link
                href={`/dashboard/clients/${contract.clientId}`}
                className="font-medium text-indigo-600 hover:text-indigo-700"
              >
                {contract.clientName}
              </Link>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <div className="text-sm text-gray-600 mb-1">Contract Value</div>
              <div className="font-medium text-gray-900">{formatCurrency(contract.value)}</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-sm text-gray-600 mb-1">Start Date</div>
              <div className="font-medium text-gray-900">
                {formatDate(contract.startDate, { dateOnly: true })}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <Calendar className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <div className="text-sm text-gray-600 mb-1">End Date</div>
              <div className="font-medium text-gray-900">
                {formatDate(contract.endDate, { dateOnly: true })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Contract Details</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <span className="text-gray-600">Created By</span>
                <span className="font-medium text-gray-900">{contract.createdBy}</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <span className="text-gray-600">Created Date</span>
                <span className="font-medium text-gray-900">
                  {formatDate(contract.createdDate)}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-gray-600">Duration</span>
                <span className="font-medium text-gray-900">
                  {Math.ceil(
                    (new Date(contract.endDate).getTime() -
                      new Date(contract.startDate).getTime()) /
                      (1000 * 60 * 60 * 24 * 30),
                  )}{' '}
                  months
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Description</h2>
            <p className="text-gray-700 leading-relaxed">{contract.description}</p>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-6">
              <Clock className="w-5 h-5 text-gray-400" />
              <h2 className="text-lg font-semibold text-gray-900">Activity Timeline</h2>
            </div>
            <div className="space-y-4">
              {activities.length === 0 ? (
                <p className="text-sm text-gray-500">No activity yet</p>
              ) : (
                activities.map((activity, index) => (
                  <div key={activity.id} className="relative">
                    {index !== activities.length - 1 && (
                      <div className="absolute left-4 top-10 bottom-0 w-0.5 bg-gray-200" />
                    )}
                    <div className="flex gap-3">
                      <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0 relative z-10">
                        <div className="w-2 h-2 bg-indigo-600 rounded-full" />
                      </div>
                      <div className="flex-1 pb-6">
                        <div className="font-medium text-gray-900 mb-1">{activity.action}</div>
                        <div className="text-sm text-gray-600 mb-1">{activity.description}</div>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <span>{activity.user}</span>
                          <span>&bull;</span>
                          <span>{formatTimeAgo(activity.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {!canEdit && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <p className="text-sm text-amber-800">
            <strong>Note:</strong>{' '}
            {isLocked && canEditRole(currentUser?.role)
              ? 'This contract is approved, so only an admin can change it.'
              : 'You have view-only access to this contract. Contact an admin to make changes.'}
          </p>
        </div>
      )}

      <ContractModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSubmit={handleEditSubmit}
        initialData={{
          clientId: contract.clientId,
          clientName: contract.clientName,
          value: contract.value,
          status: contract.status as ContractFormData['status'],
          startDate: contract.startDate.split('T')[0],
          endDate: contract.endDate.split('T')[0],
          description: contract.description,
        }}
        mode="edit"
      />
    </div>
  );
}
