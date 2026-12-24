'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Status = { enabled: boolean; recoveryCodesLeft: number };

const KEY = ['users', 'me', 'twoFactor'];

async function request<T>(method: string, body?: object): Promise<T> {
  const res = await fetch('/api/profile/2fa', {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { message?: string }).message ?? 'Request failed');
  return data as T;
}

function Field({
  id,
  label,
  value,
  onChange,
  ...props
}: Omit<React.ComponentProps<typeof Input>, 'onChange'> & {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} {...props} />
    </div>
  );
}

export function TwoFactorSettings() {
  const qc = useQueryClient();
  const status = useQuery({ queryKey: KEY, queryFn: () => request<Status>('GET') });
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [setup, setSetup] = useState<{ secret: string; qr: string } | null>(null);
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);

  const reset = () => {
    setPassword('');
    setCode('');
  };
  const onError = (error: Error) => toast.error(error.message);

  const start = useMutation({
    mutationFn: () => request<{ secret: string; qr: string }>('POST', { password }),
    onSuccess: (data) => {
      // The password is kept: turning 2FA on asks for it again.
      setCode('');
      setSetup(data);
    },
    onError,
  });
  const confirm = useMutation({
    mutationFn: () => request<{ recoveryCodes: string[] }>('PUT', { password, code }),
    onSuccess: (data) => {
      reset();
      setSetup(null);
      setRecoveryCodes(data.recoveryCodes);
      qc.invalidateQueries({ queryKey: KEY });
    },
    onError,
  });
  const disable = useMutation({
    mutationFn: () => request('DELETE', { password, code }),
    onSuccess: () => {
      reset();
      setRecoveryCodes(null);
      qc.invalidateQueries({ queryKey: KEY });
      toast.success('Two-factor authentication turned off');
    },
    onError,
  });

  const submit = (action: () => void) => (e: React.FormEvent) => {
    e.preventDefault();
    action();
  };

  if (!status.data) {
    return (
      <p className="text-sm text-gray-600">
        {status.error ? status.error.message : 'Loading two-factor settings...'}
      </p>
    );
  }

  return (
    <div className="space-y-4 max-w-2xl">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">Two-factor authentication</h3>
        <p className="text-sm text-gray-600">
          {status.data.enabled
            ? `On. Signing in asks for a code from your authenticator app. Recovery codes left: ${status.data.recoveryCodesLeft}.`
            : 'Ask for a code from an authenticator app when you sign in.'}
        </p>
      </div>

      {recoveryCodes && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 space-y-2">
          <p className="text-sm font-medium text-gray-900">
            Save these recovery codes now. Each works once if you lose your phone, and they are not
            shown again.
          </p>
          <ul className="grid grid-cols-2 gap-1 font-mono text-sm text-gray-900">
            {recoveryCodes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}

      {status.data.enabled ? (
        <form onSubmit={submit(() => disable.mutate())} className="space-y-4">
          <Field
            id="tfaPassword"
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
          />
          <Field
            id="tfaCode"
            label="App code or recovery code"
            autoComplete="one-time-code"
            value={code}
            onChange={setCode}
          />
          <Button type="submit" variant="outline" disabled={disable.isPending}>
            Turn off two-factor
          </Button>
        </form>
      ) : setup ? (
        <form onSubmit={submit(() => confirm.mutate())} className="space-y-4">
          <p className="text-sm text-gray-600">
            Scan this with your authenticator app, or type the key <code>{setup.secret}</code>. Then
            enter the 6-digit code it shows.
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element -- a data: URL, nothing to optimize */}
          <img src={setup.qr} alt="Two-factor setup QR code" width={180} height={180} />
          <Field
            id="tfaConfirm"
            label="6-digit code"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={setCode}
          />
          <div className="flex gap-2">
            <Button type="submit" disabled={confirm.isPending}>
              Turn on
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                setSetup(null);
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <form onSubmit={submit(() => start.mutate())} className="space-y-4">
          <Field
            id="tfaStart"
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
          />
          <Button type="submit" disabled={start.isPending}>
            Set up two-factor
          </Button>
        </form>
      )}
    </div>
  );
}
