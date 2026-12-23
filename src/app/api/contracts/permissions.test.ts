// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Prisma } from '@prisma/client';

const db = vi.hoisted(() => ({
  contract: { findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
  contractActivity: { create: vi.fn() },
  client: { findUnique: vi.fn() },
}));
const currentUser = vi.hoisted(() => vi.fn());
vi.mock('@/lib/prisma', () => ({ prisma: db }));
vi.mock('@/lib/getCurrentUser', () => ({ getCurrentUser: currentUser }));
vi.mock('@/lib/notify', () => ({ notify: vi.fn(), notifyAdminsOfPending: vi.fn() }));

import { POST } from './route';
import { DELETE, PATCH } from './[id]/route';

const params = { params: Promise.resolve({ id: 'c1' }) };
const request = (body?: object) =>
  new Request('http://test', { method: 'POST', body: JSON.stringify(body ?? {}) });
const stored = {
  id: 'c1',
  status: 'PENDING',
  createdById: 'u1',
  value: 1,
  client: { name: 'Acme' },
  createdBy: { name: 'Sam' },
  createdAt: new Date(),
  startDate: new Date(),
  endDate: new Date(),
};
// What Prisma throws when the row no longer matches the `where`.
const changed = new Prisma.PrismaClientKnownRequestError('gone', {
  code: 'P2025',
  clientVersion: '7',
});

beforeEach(() => {
  vi.clearAllMocks();
  currentUser.mockResolvedValue({ id: 'u1', name: 'Sam', role: 'SALES' });
  db.contract.findUnique.mockResolvedValue(stored);
  db.contract.update.mockResolvedValue(stored);
});

describe('contract routes enforce the role rules', () => {
  it('refuses a sales user creating an approved contract', async () => {
    const res = await POST(
      request({
        clientId: 'k',
        value: 1,
        status: 'approved',
        startDate: '2026-01-01',
        endDate: '2026-02-01',
        description: 'd',
      }),
    );
    expect(res.status).toBe(403);
    expect(db.contract.create).not.toHaveBeenCalled();
  });

  it('refuses a sales user approving', async () => {
    expect((await PATCH(request({ status: 'approved' }), params)).status).toBe(403);
    expect(db.contract.update).not.toHaveBeenCalled();
  });

  it('refuses a sales user deleting an approved contract', async () => {
    db.contract.findUnique.mockResolvedValue({ ...stored, status: 'APPROVED' });
    expect((await DELETE(request(), params)).status).toBe(403);
    expect(db.contract.delete).not.toHaveBeenCalled();
  });
});

describe("deleting a colleague's contract", () => {
  it.each(['DRAFT', 'PENDING', 'REJECTED'])(
    'refuses a sales user when it is %s',
    async (status) => {
      db.contract.findUnique.mockResolvedValue({ ...stored, status, createdById: 'u2' });
      expect((await DELETE(request(), params)).status).toBe(403);
      expect(db.contract.delete).not.toHaveBeenCalled();
    },
  );
});

describe('a status change between the check and the write', () => {
  it('only updates the row if the status is still the one checked', async () => {
    db.contract.update.mockRejectedValue(changed);
    expect((await PATCH(request({ value: 2 }), params)).status).toBe(409);
    expect(db.contract.update.mock.calls[0][0].where).toEqual({ id: 'c1', status: 'PENDING' });
    expect(db.contractActivity.create).not.toHaveBeenCalled();
  });

  it('only deletes the row if the status is still the one checked', async () => {
    db.contract.delete.mockRejectedValue(changed);
    expect((await DELETE(request(), params)).status).toBe(409);
    expect(db.contract.delete.mock.calls[0][0].where).toEqual({ id: 'c1', status: 'PENDING' });
  });
});
