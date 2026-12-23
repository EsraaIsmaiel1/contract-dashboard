'use client';

import { useDeferredValue, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useClients } from '@/lib/queries/clients';
import { useContracts } from '@/lib/queries/contracts';

export function GlobalSearch() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const search = useDeferredValue(query.trim());

  const close = () => setOpen(false);
  const clear = () => {
    setQuery('');
    close();
  };

  return (
    <div className="relative" onKeyDown={(e) => e.key === 'Escape' && clear()}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
      <input
        type="text"
        aria-label="Search contracts and clients"
        placeholder="Search contracts, clients..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
      />
      {open && search && (
        <>
          <div className="fixed inset-0 z-10" onClick={close} aria-hidden />
          <div className="absolute left-0 right-0 mt-2 max-h-96 overflow-y-auto bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20">
            <Results search={search} onPick={clear} />
          </div>
        </>
      )}
    </div>
  );
}

// Mounted only while there is something to search for, so a blank box requests nothing.
function Results({ search, onPick }: { search: string; onPick: () => void }) {
  const contracts = useContracts({ search, pageSize: 5 });
  const clients = useClients({ search, pageSize: 5 });
  const message = (text: string) => <p className="px-4 py-2 text-sm text-gray-500">{text}</p>;

  if (contracts.isError || clients.isError) return message('Search failed. Try again.');
  if (!contracts.data || !clients.data) return message('Searching...');

  const groups = [
    {
      title: 'Contracts',
      items: contracts.data.data.map((c) => ({
        href: `/dashboard/contracts/${c.id}`,
        name: c.clientName,
        detail: c.description,
      })),
    },
    {
      title: 'Clients',
      items: clients.data.data.map((c) => ({
        href: `/dashboard/clients/${c.id}`,
        name: c.name,
        detail: c.contactName,
      })),
    },
  ].filter((g) => g.items.length > 0);

  if (groups.length === 0) return message('No matches');

  return groups.map((group) => (
    <div key={group.title}>
      <h3 className="px-4 py-1 text-xs font-medium uppercase text-gray-500">{group.title}</h3>
      {group.items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={onPick}
          className="block px-4 py-2 hover:bg-gray-50"
        >
          <span className="block text-sm font-medium text-gray-900">{item.name}</span>
          <span className="block truncate text-xs text-gray-500">{item.detail}</span>
        </Link>
      ))}
    </div>
  ));
}
