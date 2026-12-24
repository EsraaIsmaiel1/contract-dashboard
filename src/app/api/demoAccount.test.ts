// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/getCurrentUser', () => ({
  getCurrentUser: async () => ({ id: 'demo', name: 'Demo', email: 'demo@test.com', role: 'DEMO' }),
}));
// Any database call means the request got past the guard.
vi.mock('@/lib/prisma', () => ({
  prisma: new Proxy(
    {},
    {
      get: () => {
        throw new Error('the demo account reached the database');
      },
    },
  ),
}));

import * as clients from './clients/route';
import * as client from './clients/[id]/route';
import * as contracts from './contracts/route';
import * as contract from './contracts/[id]/route';
import * as notifications from './notifications/route';
import * as twoFactor from './profile/2fa/route';
import * as avatar from './profile/avatar/route';
import * as password from './profile/password/route';
import * as preferences from './profile/preferences/route';
import * as profile from './profile/route';
import * as settings from './settings/route';
import * as users from './users/[id]/route';

type Handler = (req: Request, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
const modules = {
  clients,
  client,
  contracts,
  contract,
  notifications,
  twoFactor,
  avatar,
  password,
  preferences,
  profile,
  settings,
  users,
};

const writes = Object.entries(modules).flatMap(([name, module]) =>
  Object.entries(module)
    .filter(([method]) => ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method))
    .map(([method, handler]) => ({ route: `${method} ${name}`, handler: handler as Handler })),
);

describe('the public demo account', () => {
  it.each(writes)('cannot $route', async ({ handler }) => {
    const req = new Request('http://localhost', { method: 'POST', body: '{}' });
    const res = await handler(req, { params: Promise.resolve({ id: 'x' }) });
    expect(res.status).toBe(403);
  });
});
