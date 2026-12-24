import { useState } from 'react';
import { X } from 'lucide-react';
import { useClientOptions } from '@/lib/queries/clients';
import { useCurrentUser } from '@/lib/queries/auth';
import { useSettings } from '@/lib/queries/settings';
import { currencySymbol } from '@/lib/currency';

export type ContractStatus = 'approved' | 'pending' | 'rejected' | 'draft';

interface ContractModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ContractFormData) => void;
  initialData?: ContractFormData;
  mode: 'create' | 'edit';
}

export interface ContractFormData {
  clientId: string;
  clientName: string;
  value: number;
  status: ContractStatus;
  startDate: string;
  endDate: string;
  description: string;
}

const emptyForm: ContractFormData = {
  clientId: '',
  clientName: '',
  value: 0,
  status: 'draft',
  startDate: '',
  endDate: '',
  description: '',
};

export function ContractModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  mode,
}: ContractModalProps) {
  const [formData, setFormData] = useState<ContractFormData>(initialData || emptyForm);
  const { data: clients = [] } = useClientOptions();
  const { data: currentUser } = useCurrentUser();
  const { data: settings } = useSettings();
  const [wasOpen, setWasOpen] = useState(isOpen);

  // Reset the form only when the modal opens, so a refetch of initialData can't wipe edits.
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) setFormData(initialData || emptyForm);
  }

  // Only admins approve or reject; a contract that is already rejected still shows as such.
  const isAdmin = currentUser?.role === 'ADMIN';

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {mode === 'create' ? 'Create New Contract' : 'Edit Contract'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Client *</label>
            {mode === 'create' ? (
              <select
                required
                value={formData.clientId}
                onChange={(e) => {
                  const selected = clients.find((c) => c.id === e.target.value);
                  setFormData({
                    ...formData,
                    clientId: e.target.value,
                    clientName: selected?.name ?? '',
                  });
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
              >
                <option value="">Select a client</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                disabled
                value={formData.clientName}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700"
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contract Value *
              </label>
              <div className="relative">
                <span className="absolute left-4 top-2 text-gray-500">
                  {settings && currencySymbol(settings.currency)}
                </span>
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  required
                  value={formData.value || ''}
                  onChange={(e) => setFormData({ ...formData, value: Number(e.target.value) })}
                  className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="0"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status *</label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value as ContractStatus })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
              >
                <option value="draft">Draft</option>
                <option value="pending">Pending</option>
                {isAdmin && <option value="approved">Approved</option>}
                {(isAdmin || initialData?.status === 'rejected') && (
                  <option value="rejected">Rejected</option>
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date *</label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date *</label>
              <input
                type="date"
                required
                value={formData.endDate}
                min={formData.startDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              placeholder="Enter contract description"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              {mode === 'create' ? 'Create Contract' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
