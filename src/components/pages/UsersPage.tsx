'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { EmptyState } from '@/components/EmptyState';
import { toast } from 'sonner';
import { useCurrentUser } from '@/lib/queries/auth';
import { useFormatDate } from '@/lib/queries/profile';
import { useUpdateUserRole, useUsers, type Role } from '@/lib/queries/users';
import { ROLES } from '@/lib/validations/users';

const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Admin',
  SALES: 'Sales',
  VIEWER: 'Viewer',
  DEMO: 'Demo (locked)',
  PENDING: 'Pending (no access)',
};
const roleLabel = (role: Role) => ROLE_LABELS[role];

export function UsersPage() {
  const { data: me, isLoading: meLoading } = useCurrentUser();
  const isAdmin = me?.role === 'ADMIN';
  const { data: users = [], isLoading, isError } = useUsers(isAdmin);
  const formatDate = useFormatDate();
  const updateRole = useUpdateUserRole();

  const changeRole = (id: string, name: string, role: Role) =>
    updateRole.mutate(
      { id, role },
      {
        onSuccess: () => toast.success(`${name} is now ${roleLabel(role)}`),
        onError: (err) => toast.error(err.message),
      },
    );

  if (meLoading || (isAdmin && isLoading)) {
    return (
      <div className="p-6">
        <SkeletonLoader type="table" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="p-6">
        <EmptyState
          type="error"
          title="Admins only"
          description="You need the Admin role to manage users."
        />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6">
        <EmptyState type="error" title="Couldn't load users" description="Try again later." />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Users</h1>
        <p className="text-gray-600 mt-1">Manage who can view and edit contracts</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr className="text-left text-sm text-gray-600">
              <th className="px-6 py-3 font-medium">Name</th>
              <th className="px-6 py-3 font-medium">Email</th>
              <th className="px-6 py-3 font-medium">Joined</th>
              <th className="px-6 py-3 font-medium w-48">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {users.map((u) => {
              const isSelf = u.id === me?.id;
              return (
                <tr key={u.id} className="text-sm">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {u.name}
                    {isSelf && <span className="ml-2 text-xs text-gray-500">(you)</span>}
                  </td>
                  <td className="px-6 py-4 text-gray-600">{u.email}</td>
                  <td className="px-6 py-4 text-gray-600">{formatDate(u.createdAt)}</td>
                  <td className="px-6 py-4">
                    <Select
                      value={u.role}
                      onValueChange={(role) => changeRole(u.id, u.name, role as Role)}
                      disabled={isSelf || updateRole.isPending}
                    >
                      <SelectTrigger
                        aria-label={`Role for ${u.name}`}
                        title={isSelf ? 'You cannot change your own role' : undefined}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ROLES.map((r) => (
                          <SelectItem key={r} value={r}>
                            {roleLabel(r)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
