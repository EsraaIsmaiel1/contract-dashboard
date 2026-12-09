import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ClientModal, type ClientFormData } from './ClientModal';

const client = (): ClientFormData => ({
  name: 'Acme',
  contactName: 'Jo',
  email: 'jo@acme.test',
  phone: '1',
  industry: 'Technology',
  status: 'active',
  address: 'Street 1',
  website: '',
});

const props = { onClose: vi.fn(), onSubmit: vi.fn(), mode: 'edit' as const };

describe('ClientModal', () => {
  it('keeps edits when the parent re-renders with a new initialData object', async () => {
    const { rerender } = render(<ClientModal {...props} isOpen initialData={client()} />);
    const name = screen.getByPlaceholderText('e.g. Acme Corporation');
    await userEvent.clear(name);
    await userEvent.type(name, 'Edited');

    // e.g. a React Query refetch hands the modal an equal-but-new object
    rerender(<ClientModal {...props} isOpen initialData={client()} />);
    expect(screen.getByPlaceholderText('e.g. Acme Corporation')).toHaveValue('Edited');
  });

  it('resets to initialData when reopened', async () => {
    const { rerender } = render(<ClientModal {...props} isOpen initialData={client()} />);
    const name = screen.getByPlaceholderText('e.g. Acme Corporation');
    await userEvent.clear(name);
    await userEvent.type(name, 'Edited');

    rerender(<ClientModal {...props} isOpen={false} initialData={client()} />);
    rerender(<ClientModal {...props} isOpen initialData={client()} />);
    expect(screen.getByPlaceholderText('e.g. Acme Corporation')).toHaveValue('Acme');
  });
});
