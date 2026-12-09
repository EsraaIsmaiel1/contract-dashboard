import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ResetPasswordForm from './ResetPasswordForm';

function mockFetch(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

async function fillAndSubmit(password: string, confirm = password) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('New Password'), password);
  await user.type(screen.getByLabelText('Confirm New Password'), confirm);
  await user.click(screen.getByRole('button', { name: 'Reset Password' }));
}

afterEach(() => vi.unstubAllGlobals());

describe('ResetPasswordForm', () => {
  it('asks for a new link when the token is missing', () => {
    render(<ResetPasswordForm token="" />);
    expect(screen.getByText(/missing its token/)).toBeInTheDocument();
    expect(screen.queryByLabelText('New Password')).not.toBeInTheDocument();
  });

  it('does not call the API when the passwords differ', async () => {
    const fetchMock = mockFetch(200, {});
    render(<ResetPasswordForm token="abc" />);
    await fillAndSubmit('secret123', 'secret124');
    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends the token and password, then shows success', async () => {
    const fetchMock = mockFetch(200, { message: 'ok' });
    render(<ResetPasswordForm token="abc" />);
    await fillAndSubmit('secret123');
    expect(await screen.findByText('Password updated')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/auth/reset-password',
      expect.objectContaining({ body: JSON.stringify({ token: 'abc', password: 'secret123' }) }),
    );
  });

  it('shows the server error for an expired token', async () => {
    mockFetch(400, { message: 'Invalid or expired reset token' });
    render(<ResetPasswordForm token="old" />);
    await fillAndSubmit('secret123');
    expect(await screen.findByText('Invalid or expired reset token')).toBeInTheDocument();
  });
});
