'use client';

import { useDeferredValue, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Plus,
  MoreVertical,
  Mail,
  Phone,
  Globe,
  TrendingUp,
  Building2,
  Users as UsersIcon,
  Eye,
  Pencil,
  Trash2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ClientModal, type ClientFormData } from '@/components/ClientModal';
import { toast } from 'sonner';
import { canEdit as canEditRole } from '@/lib/permissions';
import { useCurrentUser } from '@/lib/queries/auth';
import {
  useClients,
  useCreateClient,
  useUpdateClient,
  useDeleteClient,
  type ClientListItem,
} from '@/lib/queries/clients';
import { useFormatCurrency } from '@/lib/queries/settings';
import { clickThrough } from '@/lib/clickThrough';

export function ClientsPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [industryFilter, setIndustryFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientListItem | null>(null);
  const [deletingClient, setDeletingClient] = useState<ClientListItem | null>(null);

  const deferredSearch = useDeferredValue(searchQuery.trim());
  const { data: clientsResponse, isLoading } = useClients({
    search: deferredSearch || undefined,
    status: statusFilter === 'all' ? undefined : statusFilter,
    industry: industryFilter === 'all' ? undefined : industryFilter,
    page: currentPage,
    pageSize: itemsPerPage,
  });
  const pageClients = clientsResponse?.data ?? [];
  const matchingClients = clientsResponse?.total ?? 0;
  const totalPages = Math.ceil(matchingClients / itemsPerPage);
  // Deleting the last card of the last page leaves us past the end.
  if (totalPages > 0 && currentPage > totalPages) setCurrentPage(totalPages);

  const { data: currentUser } = useCurrentUser();
  const canEdit = canEditRole(currentUser?.role);

  const createMutation = useCreateClient({
    onSuccess: () => toast.success('Client added successfully'),
    onError: (err) => toast.error(err.message),
  });
  const updateMutation = useUpdateClient({
    onSuccess: () => toast.success('Client updated successfully'),
    onError: (err) => toast.error(err.message),
  });
  const deleteMutation = useDeleteClient({
    onSuccess: () => {
      toast.success(`${deletingClient?.name} has been removed`);
      setDeletingClient(null);
    },
    onError: (err) => {
      toast.error(err.message);
      setDeletingClient(null);
    },
  });

  const industries = clientsResponse?.industries ?? [];

  const money = useFormatCurrency();
  const formatCurrency = (value: number) => money(value, { minimumFractionDigits: 0 });

  const handleAddClient = (data: ClientFormData) => {
    createMutation.mutate(data);
  };

  const handleEditClient = (data: ClientFormData) => {
    if (!editingClient) return;
    updateMutation.mutate({ id: editingClient.id, data });
    setEditingClient(null);
  };

  const handleDeleteClient = () => {
    if (!deletingClient) return;
    deleteMutation.mutate(deletingClient.id);
  };

  const openEdit = (client: ClientListItem) => {
    setEditingClient(client);
    setShowModal(true);
  };

  const toFormData = (c: ClientListItem): ClientFormData => ({
    name: c.name,
    contactName: c.contactName,
    email: c.email,
    phone: c.phone,
    industry: c.industry,
    status: c.status,
    address: c.address,
    website: c.website || '',
  });

  const { totalClients = 0, activeClients = 0, totalValue = 0 } = clientsResponse?.stats ?? {};

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-gray-500">Loading clients...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Clients</h1>
          <p className="text-gray-600 mt-1">Manage your client relationships</p>
        </div>
        {canEdit && (
          <Button
            onClick={() => {
              setEditingClient(null);
              setShowModal(true);
            }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Client
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
              <UsersIcon className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
          <div className="text-2xl font-semibold text-gray-900 mb-1">{totalClients}</div>
          <div className="text-sm text-gray-600">Total Clients</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="text-2xl font-semibold text-gray-900 mb-1">{activeClients}</div>
          <div className="text-sm text-gray-600">Active Clients</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="text-2xl font-semibold text-gray-900 mb-1">
            {formatCurrency(totalValue)}
          </div>
          <div className="text-sm text-gray-600">Total Contract Value</div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="Search clients..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-10"
            />
          </div>
          <Select
            value={statusFilter}
            onValueChange={(v) => {
              setStatusFilter(v);
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={industryFilter}
            onValueChange={(v) => {
              setIndustryFilter(v);
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="Filter by industry" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Industries</SelectItem>
              {industries.map((industry) => (
                <SelectItem key={industry} value={industry}>
                  {industry}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="mt-3 text-sm text-gray-500">
          Showing {pageClients.length} of {matchingClients} clients
        </div>
      </div>

      {pageClients.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
          <UsersIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="font-semibold text-gray-900 mb-2">No clients found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your search or filter criteria</p>
          <Button
            variant="outline"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
              setIndustryFilter('all');
              setCurrentPage(1);
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pageClients.map((client) => (
            <div
              key={client.id}
              className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow group cursor-pointer"
              onClick={clickThrough(() => router.push(`/dashboard/clients/${client.id}`))}
            >
              <div className="flex items-start justify-between mb-4">
                <button
                  onClick={() => router.push(`/dashboard/clients/${client.id}`)}
                  className="flex items-center gap-3 flex-1 text-left hover:opacity-80 transition-opacity"
                >
                  <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
                      {client.name}
                    </h3>
                    <Badge
                      variant={client.status === 'active' ? 'default' : 'secondary'}
                      className={
                        client.status === 'active'
                          ? 'bg-green-100 text-green-800 hover:bg-green-100'
                          : 'bg-gray-100 text-gray-600'
                      }
                    >
                      {client.status}
                    </Badge>
                  </div>
                </button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-48"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <DropdownMenuItem
                      onClick={() => router.push(`/dashboard/clients/${client.id}`)}
                      className="gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      View Details
                    </DropdownMenuItem>
                    {canEdit && (
                      <>
                        <DropdownMenuItem onClick={() => openEdit(client)} className="gap-2">
                          <Pencil className="w-4 h-4" />
                          Edit Client
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => setDeletingClient(client)}
                          className="text-red-600 focus:text-red-600 gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete Client
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span className="truncate">{client.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span>{client.phone}</span>
                </div>
                {client.website && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Globe className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <a
                      href={client.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:text-indigo-700 truncate"
                    >
                      {client.website.replace(/^https?:\/\//, '')}
                    </a>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-gray-100">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-gray-500 mb-0.5">Contract Value</div>
                    <div className="font-semibold text-gray-900 text-sm">
                      {formatCurrency(client.totalContractValue)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-0.5">Active Contracts</div>
                    <div className="font-semibold text-gray-900 text-sm">
                      {client.activeContracts}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              aria-label="Previous page"
              className="p-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              aria-label="Next page"
              className="p-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      <ClientModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingClient(null);
        }}
        onSubmit={editingClient ? handleEditClient : handleAddClient}
        initialData={editingClient ? toFormData(editingClient) : undefined}
        mode={editingClient ? 'edit' : 'create'}
      />

      {deletingClient && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Delete Client</h3>
                <p className="text-sm text-gray-500">This action cannot be undone</p>
              </div>
            </div>
            <p className="text-gray-700 mb-6">
              Are you sure you want to delete{' '}
              <span className="font-semibold">{deletingClient.name}</span>? All associated data will
              be permanently removed.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeletingClient(null)}
                className="px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteClient}
                disabled={deleteMutation.isPending}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-70"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete Client'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
