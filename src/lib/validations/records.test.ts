import { describe, expect, it } from 'vitest';
import {
  clientCreateSchema,
  clientUpdateSchema,
  contractCreateSchema,
  contractUpdateSchema,
  dateOrderError,
} from './records';

const contract = {
  clientId: 'k',
  value: 10.5,
  status: 'draft',
  startDate: '2026-01-01',
  endDate: '2026-02-01',
  description: 'Support',
};
const client = {
  name: 'Acme',
  contactName: 'Jo',
  email: 'jo@acme.test',
  phone: '1',
  industry: 'Cloud',
  status: 'active',
  address: 'Street 1',
  website: '',
};

describe('contract schemas', () => {
  it('accepts what the form sends and upper-cases the status', () => {
    expect(contractCreateSchema.parse(contract).status).toBe('DRAFT');
    expect(contractUpdateSchema.parse({ value: 2 })).toEqual({ value: 2 });
  });

  it.each([
    { value: 0 },
    { value: -5 },
    { value: '10' },
    { value: null },
    { status: 'signed' },
    { status: 5 },
    { startDate: 'soon' },
    { endDate: '' },
    { description: '   ' },
    { clientId: '' },
  ])('rejects %o on create and update', (bad) => {
    expect(contractCreateSchema.safeParse({ ...contract, ...bad }).success).toBe(false);
    expect(contractUpdateSchema.safeParse(bad).success).toBe(false);
  });

  it('rejects an end date before the start date, but allows the same day', () => {
    expect(dateOrderError(new Date('2026-02-01'), new Date('2026-01-31'))).toBeTruthy();
    expect(dateOrderError(new Date('2026-02-01'), new Date('2026-02-01'))).toBeNull();
  });
});

describe('client schemas', () => {
  it('accepts what the form sends and stores a blank website as null', () => {
    expect(clientCreateSchema.parse(client)).toMatchObject({ status: 'ACTIVE', website: null });
    expect(clientUpdateSchema.parse({ name: ' New ' })).toEqual({ name: 'New' });
  });

  it.each([
    { name: '  ' },
    { email: 'nope' },
    { phone: '' },
    { status: 'gone' },
    { website: 'javascript:alert(1)' },
    { website: 'acme.com' },
  ])('rejects %o on create and update', (bad) => {
    expect(clientCreateSchema.safeParse({ ...client, ...bad }).success).toBe(false);
    expect(clientUpdateSchema.safeParse(bad).success).toBe(false);
  });

  it('explains what a website must look like', () => {
    const result = clientUpdateSchema.safeParse({ website: 'ftp://acme.com' });
    expect(result.error?.issues[0].message).toBe('Website must start with http:// or https://');
  });

  it('requires every field on create', () => {
    expect(clientCreateSchema.safeParse({ name: 'Acme' }).success).toBe(false);
  });
});
