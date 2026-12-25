'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  ChevronLeft,
  ChevronRight,
  Users,
  Settings,
  ShieldCheck,
  Menu,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { useCurrentUser } from '@/lib/queries/auth';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Contracts', href: '/dashboard/contracts', icon: FileText },
  { name: 'Clients', href: '/dashboard/clients', icon: Users },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

const adminNavigation = [{ name: 'Users', href: '/dashboard/users', icon: ShieldCheck }];

function NavLinks({ isCollapsed, inDrawer }: { isCollapsed?: boolean; inDrawer?: boolean }) {
  const pathname = usePathname();
  const { data: user } = useCurrentUser();
  const items = user?.role === 'ADMIN' ? [...navigation, ...adminNavigation] : navigation;

  return (
    <nav className="flex-1 px-4 py-6 space-y-1">
      {items.map((item) => {
        const isActive =
          item.href === '/dashboard'
            ? pathname === '/dashboard'
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;

        const link = (
          <Link
            key={item.name}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
              isActive ? 'bg-indigo-50 text-indigo-600' : 'text-gray-700 hover:bg-gray-50'
            } ${isCollapsed ? 'justify-center' : ''}`}
            title={isCollapsed ? item.name : undefined}
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && <span className="font-medium">{item.name}</span>}
          </Link>
        );
        // In the phone drawer, picking a page also closes it.
        return inDrawer ? (
          <SheetClose asChild key={item.name}>
            {link}
          </SheetClose>
        ) : (
          link
        );
      })}
    </nav>
  );
}

/** The sidebar's pages as a drawer, for screens too narrow for the sidebar. */
export function MobileNav() {
  return (
    <Sheet>
      <SheetTrigger
        aria-label="Open menu"
        className="md:hidden shrink-0 p-2 mr-2 text-gray-600 hover:bg-gray-50 rounded-lg"
      >
        <Menu className="w-5 h-5" />
      </SheetTrigger>
      <SheetContent side="left" aria-describedby={undefined} className="w-64 gap-0 bg-white">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <div className="flex items-center h-16 px-6 border-b border-gray-200">
          <Logo />
        </div>
        <NavLinks inDrawer />
      </SheetContent>
    </Sheet>
  );
}

export function Sidebar({ isCollapsed, onToggleCollapse }: SidebarProps) {
  return (
    <aside
      className={`hidden md:block fixed left-0 top-0 h-full bg-white border-r border-gray-200 transition-all duration-300 z-30 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <Logo showName={!isCollapsed} className={isCollapsed ? 'mx-auto' : ''} />
        </div>

        <NavLinks isCollapsed={isCollapsed} />

        <div className="p-4 border-t border-gray-200">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="flex items-center justify-center w-full px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <ChevronRight className="w-5 h-5" />
            ) : (
              <>
                <ChevronLeft className="w-5 h-5" />
                <span className="ml-2 font-medium">Collapse</span>
              </>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}
