import { describe, expect, it } from 'vitest';
import { canDeleteContract, canEdit, contractPermissionError } from './permissions';

describe('canEdit', () => {
  it('is true for admin and sales only', () => {
    expect(canEdit('ADMIN')).toBe(true);
    expect(canEdit('SALES')).toBe(true);
    expect(canEdit('VIEWER')).toBe(false);
    expect(canEdit(undefined)).toBe(false);
  });
});

describe('contractPermissionError', () => {
  it('lets an admin approve, reject and change approved contracts', () => {
    expect(contractPermissionError('ADMIN', 'PENDING', 'APPROVED')).toBeNull();
    expect(contractPermissionError('ADMIN', 'PENDING', 'REJECTED')).toBeNull();
    expect(contractPermissionError('ADMIN', 'APPROVED', 'DRAFT')).toBeNull();
    expect(contractPermissionError('ADMIN', 'APPROVED')).toBeNull();
  });

  it('stops sales approving or rejecting, on create and on update', () => {
    expect(contractPermissionError('SALES', null, 'APPROVED')).toBeTruthy();
    expect(contractPermissionError('SALES', null, 'REJECTED')).toBeTruthy();
    expect(contractPermissionError('SALES', 'PENDING', 'APPROVED')).toBeTruthy();
    expect(contractPermissionError('SALES', 'DRAFT', 'REJECTED')).toBeTruthy();
  });

  it('locks approved contracts for sales, including delete', () => {
    expect(contractPermissionError('SALES', 'APPROVED')).toBeTruthy();
    expect(contractPermissionError('SALES', 'APPROVED', 'APPROVED')).toBeTruthy();
    expect(contractPermissionError('SALES', 'APPROVED', 'DRAFT')).toBeTruthy();
  });

  it('lets sales draft, submit and rework rejected contracts', () => {
    expect(contractPermissionError('SALES', null, 'DRAFT')).toBeNull();
    expect(contractPermissionError('SALES', 'DRAFT', 'PENDING')).toBeNull();
    expect(contractPermissionError('SALES', 'REJECTED', 'REJECTED')).toBeNull();
    expect(contractPermissionError('SALES', 'REJECTED', 'PENDING')).toBeNull();
  });

  it('gives viewers nothing', () => {
    expect(contractPermissionError('VIEWER', 'DRAFT')).toBeTruthy();
  });
});

describe('canDeleteContract', () => {
  const sales = { id: 'me', role: 'SALES' };

  it('lets sales delete only their own, whatever the status', () => {
    expect(canDeleteContract(sales, 'me')).toBe(true);
    expect(canDeleteContract(sales, 'colleague')).toBe(false);
  });

  it("lets an admin delete anyone's and a viewer nothing", () => {
    expect(canDeleteContract({ id: 'a', role: 'ADMIN' }, 'colleague')).toBe(true);
    expect(canDeleteContract({ id: 'me', role: 'VIEWER' }, 'me')).toBe(false);
    expect(canDeleteContract(undefined, 'me')).toBe(false);
  });
});
