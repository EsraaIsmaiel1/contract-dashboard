import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TopNav } from './TopNav';

const markRead = vi.hoisted(() => vi.fn());
const note = vi.hoisted(() => ({ read: false, createdAt: '2026-01-01T00:00:00Z' }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/dashboard',
}));
vi.mock('./GlobalSearch', () => ({ GlobalSearch: () => null }));
vi.mock('@/lib/queries/auth', () => ({
  useCurrentUser: () => ({ data: null }),
  useLogoutMutation: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/lib/queries/notifications', () => ({
  useMarkNotificationsRead: () => ({ mutate: markRead }),
  useNotifications: () => ({
    data: [
      { ...note, id: 'n1', text: 'Sam edited the Acme contract', contractId: 'c1' },
      { ...note, id: 'n2', text: 'An older notice', contractId: null },
    ],
  }),
}));

describe('TopNav notifications', () => {
  it('links a notification to its contract, then closes and marks all read', async () => {
    render(<TopNav sidebarCollapsed={false} />);
    await userEvent.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(screen.queryByRole('link', { name: /An older notice/ })).not.toBeInTheDocument();

    const link = screen.getByRole('link', { name: /edited the Acme contract/ });
    expect(link).toHaveAttribute('href', '/dashboard/contracts/c1');
    await userEvent.click(link);
    expect(markRead).toHaveBeenCalled();
    expect(screen.queryByText('An older notice')).not.toBeInTheDocument();
  });
});

describe('TopNav phone menu', () => {
  it('opens a drawer with the pages and closes it when one is picked', async () => {
    render(<TopNav sidebarCollapsed={false} />);
    expect(screen.queryByRole('link', { name: 'Contracts' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const link = screen.getByRole('link', { name: 'Contracts' });
    expect(link).toHaveAttribute('href', '/dashboard/contracts');

    // jsdom can't navigate; only the closing matters here.
    window.addEventListener('click', (e) => e.preventDefault(), { once: true });
    await userEvent.click(link);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
