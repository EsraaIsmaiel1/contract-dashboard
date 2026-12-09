import { type ContractStatus } from '@/lib/queries/contracts';

interface StatusBadgeProps {
  status: ContractStatus;
  size?: 'sm' | 'md' | 'lg';
}

const statusConfig = {
  approved: {
    label: 'Approved',
    className: 'bg-green-50 text-green-700 border-green-200',
  },
  pending: {
    label: 'Pending',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-red-50 text-red-700 border-red-200',
  },
  draft: {
    label: 'Draft',
    className: 'bg-gray-50 text-gray-700 border-gray-200',
  },
};

const sizeClasses = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-2.5 py-1',
  lg: 'text-base px-3 py-1.5',
};

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center rounded-md border font-medium ${config.className} ${sizeClasses[size]}`}
    >
      {config.label}
    </span>
  );
}
