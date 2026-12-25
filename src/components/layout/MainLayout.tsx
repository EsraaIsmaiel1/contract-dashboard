'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useCurrentUser } from '@/lib/queries/auth';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';
import { PendingApproval } from './PendingApproval';
import { ThemeSync } from '@/components/ThemeSync';

type MainLayoutProps = {
  children: ReactNode;
};

export function MainLayout({ children }: MainLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const router = useRouter();
  const { data: user, isSuccess } = useCurrentUser();

  // The proxy only checks the token's signature; a session signed out elsewhere comes back as null here.
  useEffect(() => {
    if (isSuccess && user === null) router.replace('/login');
  }, [isSuccess, user, router]);

  if (user?.role === 'PENDING') return <PendingApproval email={user.email} />;

  return (
    <div className="min-h-screen bg-gray-50">
      <ThemeSync />
      <Sidebar
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <div className={`transition-all duration-300 ${sidebarCollapsed ? 'md:ml-20' : 'md:ml-64'}`}>
        <TopNav sidebarCollapsed={sidebarCollapsed} />
        <main className="pt-16">{children}</main>
      </div>
    </div>
  );
}
