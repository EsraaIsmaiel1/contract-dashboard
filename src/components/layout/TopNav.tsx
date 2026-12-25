'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, ChevronDown, User, Settings, LogOut } from 'lucide-react';
import { useCurrentUser, useLogoutMutation } from '@/lib/queries/auth';
import { useMarkNotificationsRead, useNotifications } from '@/lib/queries/notifications';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { GlobalSearch } from '@/components/layout/GlobalSearch';
import { cn } from '@/components/ui/utils';
import { MobileNav } from '@/components/layout/Sidebar';
import { formatDistanceToNow } from 'date-fns';

type TopNavProps = {
  sidebarCollapsed: boolean;
};

export function TopNav({ sidebarCollapsed }: TopNavProps) {
  const router = useRouter();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const { data: user } = useCurrentUser();
  const { data: notifications = [] } = useNotifications();

  const logoutMutation = useLogoutMutation({
    onSuccess: () => router.push('/login'),
  });

  const markRead = useMarkNotificationsRead();
  const unreadCount = notifications.filter((n) => !n.read).length;

  // Mark as read on close, so unread items stay highlighted while the panel is open.
  const closeNotifications = () => {
    setShowNotifications(false);
    if (unreadCount > 0) markRead.mutate();
  };

  const avatar = user?.name
    ? user.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : '?';

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const handleMenuItemClick = (path: string) => {
    setShowUserMenu(false);
    router.push(path);
  };

  return (
    <header
      className={cn(
        'fixed top-0 right-0 h-16 bg-white border-b border-gray-200 z-20 flex items-center justify-between px-4 md:px-6 left-0',
        sidebarCollapsed ? 'md:left-20' : 'md:left-64',
      )}
    >
      <MobileNav />
      <div className="flex-1 max-w-xl">
        <GlobalSearch />
      </div>

      <div className="flex items-center gap-2 md:gap-4 ml-2 md:ml-6">
        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => (showNotifications ? closeNotifications() : setShowNotifications(true))}
            className="relative p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            )}
          </button>

          {showNotifications && (
            <>
              <div className="fixed inset-0 z-10" onClick={closeNotifications} aria-hidden />
              <div className="fixed inset-x-4 top-16 sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:w-80 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20">
                <div className="px-4 py-2 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-900">Notifications</h3>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-sm text-gray-500">
                      No notifications
                    </div>
                  ) : (
                    notifications.map((notification) => {
                      const className = cn(
                        'block px-4 py-3 border-l-2',
                        notification.read
                          ? 'border-transparent'
                          : 'border-indigo-600 bg-indigo-50/30',
                      );
                      const body = (
                        <>
                          <p className="text-sm text-gray-900">{notification.text}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {formatDistanceToNow(new Date(notification.createdAt), {
                              addSuffix: true,
                            })}
                          </p>
                        </>
                      );
                      return notification.contractId ? (
                        <Link
                          key={notification.id}
                          href={`/dashboard/contracts/${notification.contractId}`}
                          onClick={closeNotifications}
                          className={cn(className, 'hover:bg-gray-50')}
                        >
                          {body}
                        </Link>
                      ) : (
                        <div key={notification.id} className={className}>
                          {body}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <Avatar className="size-8">
              <AvatarImage src={user?.avatarUrl ?? undefined} alt="" className="object-cover" />
              <AvatarFallback className="bg-indigo-600 text-sm text-white font-medium">
                {avatar}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:block text-left">
              <div className="text-sm font-medium text-gray-900">{user?.name ?? 'Loading...'}</div>
              <div className="text-xs text-gray-500 capitalize">{user?.role?.toLowerCase()}</div>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>

          {showUserMenu && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowUserMenu(false)}
                aria-hidden
              />
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20">
                <div className="px-4 py-3 border-b border-gray-200">
                  <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleMenuItemClick('/dashboard/profile')}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <User className="w-4 h-4" />
                  Profile
                </button>
                <button
                  type="button"
                  onClick={() => handleMenuItemClick('/dashboard/settings')}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  Settings
                </button>
                <div className="my-1 border-t border-gray-200" />
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={logoutMutation.isPending}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  {logoutMutation.isPending ? 'Signing out...' : 'Sign Out'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
