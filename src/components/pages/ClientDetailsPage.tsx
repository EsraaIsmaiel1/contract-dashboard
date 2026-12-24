'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Edit,
  Mail,
  Phone,
  Globe,
  MapPin,
  Building2,
  Calendar,
  DollarSign,
  FileText,
  TrendingUp,
  ExternalLink,
  Eye,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/EmptyState';
import { ClientModal, type ClientFormData } from '@/components/ClientModal';
import { toast } from 'sonner';
import { canEdit as canEditRole } from '@/lib/permissions';
import { useCurrentUser } from '@/lib/queries/auth';
import { useFormatDate } from '@/lib/queries/profile';
import { useState } from 'react';
import { useClient, useUpdateClient } from '@/lib/queries/clients';
import { useFormatCurrency } from '@/lib/queries/settings';
import { clickThrough } from '@/lib/clickThrough';

export function ClientDetailsPage() {
  const params = useParams();
  const formatDate = useFormatDate();
  const id = params.id as string;
  const router = useRouter();
  const [showEditModal, setShowEditModal] = useState(false);

  const { data: client, isLoading } = useClient(id);
  const { data: currentUser } = useCurrentUser();
  const updateMutation = useUpdateClient({
    onSuccess: () => toast.success('Client updated successfully'),
    onError: (err) => toast.error(err.message),
  });

  const money = useFormatCurrency();

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-gray-500">Loading client...</div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="p-6">
        <EmptyState
          type="error"
          title="Client not found"
          description="The client you're looking for doesn't exist or has been removed."
          action={{ label: 'Back to Clients', onClick: () => router.push('/dashboard/clients') }}
        />
      </div>
    );
  }

  const clientContracts = client.contracts ?? [];

  const formatCurrency = (value: number) => money(value, { minimumFractionDigits: 0 });

  const handleEditSubmit = (data: ClientFormData) => {
    updateMutation.mutate({ id: client.id, data });
  };

  const toFormData = (): ClientFormData => ({
    name: client.name,
    contactName: client.contactName,
    email: client.email,
    phone: client.phone,
    industry: client.industry,
    status: client.status,
    address: client.address,
    website: client.website || '',
  });

  const totalValue = clientContracts.reduce((sum, c) => sum + c.value, 0);
  const activeContractCount = clientContracts.filter((c) => c.status === 'approved').length;

  const statusColors: Record<string, string> = {
    approved: 'bg-green-100 text-green-800',
    pending: 'bg-amber-100 text-amber-800',
    rejected: 'bg-red-100 text-red-800',
    draft: 'bg-gray-100 text-gray-600',
  };

  return (
    <div className="p-6 space-y-6">
      <button
        onClick={() => router.push('/dashboard/clients')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Clients
      </button>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Building2 className="w-8 h-8 text-indigo-600" />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl font-semibold text-gray-900">{client.name}</h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    client.status === 'active'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {client.status === 'active' ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <Badge
                  variant="secondary"
                  className="bg-indigo-50 text-indigo-700 border-indigo-100"
                >
                  {client.industry}
                </Badge>
                <span className="text-gray-400">&middot;</span>
                <span className="text-sm text-gray-500">
                  Client since {formatDate(client.joinedDate)}
                </span>
              </div>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-1.5 text-sm text-gray-600">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <a
                    href={`mailto:${client.email}`}
                    className="hover:text-indigo-600 transition-colors"
                  >
                    {client.email}
                  </a>
                </div>
                <div className="flex items-center gap-1.5 text-sm text-gray-600">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span>{client.phone}</span>
                </div>
                {client.website && (
                  <div className="flex items-center gap-1.5 text-sm text-gray-600">
                    <Globe className="w-4 h-4 text-gray-400" />
                    <a
                      href={client.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors"
                    >
                      Visit website
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
          {canEditRole(currentUser?.role) && (
            <button
              onClick={() => setShowEditModal(true)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm text-gray-700"
            >
              <Edit className="w-4 h-4" />
              Edit Client
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mb-3">
            <FileText className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="text-2xl font-semibold text-gray-900">{clientContracts.length}</div>
          <div className="text-sm text-gray-500 mt-0.5">Total Contracts</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-3">
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <div className="text-2xl font-semibold text-gray-900">{activeContractCount}</div>
          <div className="text-sm text-gray-500 mt-0.5">Active Contracts</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
            <DollarSign className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-2xl font-semibold text-gray-900">{formatCurrency(totalValue)}</div>
          <div className="text-sm text-gray-500 mt-0.5">Total Value</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
            <Calendar className="w-5 h-5 text-purple-600" />
          </div>
          <div className="text-2xl font-semibold text-gray-900">
            {Math.floor(
              (new Date().getTime() - new Date(client.joinedDate).getTime()) /
                (1000 * 60 * 60 * 24 * 30),
            )}
          </div>
          <div className="text-sm text-gray-500 mt-0.5">Months as Client</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Contracts</h2>
              <span className="text-sm text-gray-500">{clientContracts.length} total</span>
            </div>

            {clientContracts.length === 0 ? (
              <div className="py-12 text-center">
                <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No contracts yet</p>
                <p className="text-sm text-gray-400 mt-1">
                  Contracts created for this client will appear here
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Value
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {clientContracts.map((contract) => (
                      <tr
                        key={contract.id}
                        className="hover:bg-gray-50 transition-colors cursor-pointer"
                        onClick={clickThrough(() =>
                          router.push(`/dashboard/contracts/${contract.id}`),
                        )}
                      >
                        <td className="px-5 py-3.5">
                          <span className="text-sm text-gray-600 line-clamp-1">
                            {contract.description}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span className="text-sm font-medium text-gray-900">
                            {formatCurrency(contract.value)}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusColors[contract.status]}`}
                          >
                            {contract.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Link
                            href={`/dashboard/contracts/${contract.id}`}
                            className="inline-flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-700 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Company Details</h3>
            <div className="space-y-4">
              <div>
                <div className="text-xs text-gray-500 mb-1 uppercase tracking-wider">
                  Primary Contact
                </div>
                <div className="text-sm font-medium text-gray-900">{client.contactName}</div>
              </div>
              <div className="border-t border-gray-100 pt-4">
                <div className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Address</div>
                <div className="flex items-start gap-2 text-sm text-gray-700">
                  <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                  <span>{client.address}</span>
                </div>
              </div>
              {client.website && (
                <div className="border-t border-gray-100 pt-4">
                  <div className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Website</div>
                  <a
                    href={client.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-700 transition-colors break-all"
                  >
                    <Globe className="w-4 h-4 flex-shrink-0" />
                    {client.website.replace(/^https?:\/\//, '')}
                  </a>
                </div>
              )}
              <div className="border-t border-gray-100 pt-4">
                <div className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Industry</div>
                <div className="text-sm font-medium text-gray-900">{client.industry}</div>
              </div>
              <div className="border-t border-gray-100 pt-4">
                <div className="text-xs text-gray-500 mb-1 uppercase tracking-wider">
                  Client Since
                </div>
                <div className="text-sm font-medium text-gray-900">
                  {formatDate(client.joinedDate)}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Contract Summary</h3>
            <div className="space-y-3">
              {(['approved', 'pending', 'draft', 'rejected'] as const).map((status) => {
                const count = clientContracts.filter((c) => c.status === status).length;
                return (
                  <div key={status} className="flex items-center justify-between">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusColors[status]}`}
                    >
                      {status}
                    </span>
                    <span className="text-sm font-medium text-gray-900">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <ClientModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSubmit={handleEditSubmit}
        initialData={toFormData()}
        mode="edit"
      />
    </div>
  );
}
