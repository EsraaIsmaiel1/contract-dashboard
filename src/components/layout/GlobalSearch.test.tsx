import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GlobalSearch } from './GlobalSearch';

function mockApi(contracts: object[], clients: object[], status = 200) {
  const fetch = vi.fn(async (url: string) =>
    Response.json({ data: url.startsWith('/api/contracts') ? contracts : clients }, { status }),
  );
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <GlobalSearch />
    </QueryClientProvider>,
  );
  return screen.getByRole('textbox', { name: 'Search contracts and clients' });
}

afterEach(() => vi.unstubAllGlobals());

describe('GlobalSearch', () => {
  it('asks the server for nothing while the box is blank', async () => {
    const fetch = mockApi([], []);
    await userEvent.type(setup(), '   ');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('links to matching contracts and clients', async () => {
    mockApi(
      [{ id: 'c1', clientName: 'Acme', description: 'Support plan' }],
      [{ id: 'k1', name: 'Acme', contactName: 'Jo' }],
    );
    await userEvent.type(setup(), 'acm');
    expect(await screen.findByRole('link', { name: /Support plan/ })).toHaveAttribute(
      'href',
      '/dashboard/contracts/c1',
    );
    expect(screen.getByRole('link', { name: /Jo/ })).toHaveAttribute(
      'href',
      '/dashboard/clients/k1',
    );
  });

  it('says when nothing matches', async () => {
    mockApi([], []);
    await userEvent.type(setup(), 'zzz');
    expect(await screen.findByText('No matches')).toBeInTheDocument();
  });

  it('says when the search fails instead of claiming no matches', async () => {
    mockApi([], [], 500);
    await userEvent.type(setup(), 'acm');
    expect(await screen.findByText('Search failed. Try again.')).toBeInTheDocument();
  });

  it('closes and clears on Escape', async () => {
    mockApi([], []);
    const input = setup();
    await userEvent.type(input, 'zzz');
    await screen.findByText('No matches');
    await userEvent.keyboard('{Escape}');
    expect(input).toHaveValue('');
    expect(screen.queryByText('No matches')).not.toBeInTheDocument();
  });
});
