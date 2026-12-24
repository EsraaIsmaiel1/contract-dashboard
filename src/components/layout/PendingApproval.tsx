'use client';

import { useRouter } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { useLogoutMutation } from '@/lib/queries/auth';

/** All a new account sees until an admin gives it a role. */
export function PendingApproval({ email }: { email: string }) {
  const router = useRouter();
  const logout = useLogoutMutation({ onSuccess: () => router.push('/login') });

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center bg-white border border-gray-200 rounded-xl p-8 space-y-4">
        <Logo size="lg" />
        <h1 className="text-xl font-semibold text-gray-900">Waiting for approval</h1>
        <p className="text-sm text-gray-600">
          Your account {email} was created. An admin has to approve it before you can see any
          clients or contracts.
        </p>
        <div className="flex justify-center gap-2">
          <Button onClick={() => window.location.reload()}>Check again</Button>
          <Button variant="outline" onClick={() => logout.mutate()} disabled={logout.isPending}>
            Sign out
          </Button>
        </div>
      </div>
    </main>
  );
}
