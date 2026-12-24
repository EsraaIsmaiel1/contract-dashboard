// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ appSetting: { findUnique: vi.fn(), upsert: vi.fn() } }));
const currentUser = vi.hoisted(() => vi.fn());
vi.mock('@/lib/prisma', () => ({ prisma: db }));
vi.mock('@/lib/getCurrentUser', () => ({ getCurrentUser: currentUser }));

import { GET, PATCH } from './route';
import { formatCurrency, currencySymbol } from '@/lib/currency';
import { imageExtension } from '@/lib/imageType';

const patch = (body: object) =>
  PATCH(new Request('http://test', { method: 'PATCH', body: JSON.stringify(body) }));

beforeEach(() => {
  vi.clearAllMocks();
  currentUser.mockResolvedValue({ id: 'u1', role: 'ADMIN' });
  db.appSetting.upsert.mockResolvedValue({ currency: 'eur' });
});

describe('company currency', () => {
  it('defaults to USD before anyone picks one', async () => {
    expect(await (await GET()).json()).toEqual({ currency: 'usd' });
  });

  it('lets only an admin change it, to a known currency', async () => {
    expect((await patch({ currency: 'eur' })).status).toBe(200);
    expect((await patch({ currency: 'xyz' })).status).toBe(400);
    currentUser.mockResolvedValue({ id: 'u2', role: 'SALES' });
    expect((await patch({ currency: 'eur' })).status).toBe(403);
    expect(db.appSetting.upsert).toHaveBeenCalledTimes(1);
  });

  it('labels amounts without converting them', () => {
    expect(formatCurrency(1500, 'eur', { minimumFractionDigits: 0 })).toBe('€1,500');
    expect(currencySymbol('gbp')).toBe('£');
  });
});

describe('avatar file check', () => {
  it('reads the type from the bytes, not the name', () => {
    expect(imageExtension(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe('png');
    expect(imageExtension(new TextEncoder().encode('<svg onload=alert(1)>'))).toBeNull();
    expect(imageExtension(new TextEncoder().encode('RIFF0000WAVE'))).toBeNull();
  });
});
