import { describe, expect, it } from 'vitest';
import { roleChangeError, roleForNewUser, roleUpdateSchema } from './users';

describe('roleUpdateSchema', () => {
  it('accepts a known role', () => {
    expect(roleUpdateSchema.parse({ role: 'VIEWER' })).toEqual({ role: 'VIEWER' });
  });
  it('rejects anything else', () => {
    expect(roleUpdateSchema.safeParse({ role: 'OWNER' }).success).toBe(false);
    expect(roleUpdateSchema.safeParse({ role: 'admin' }).success).toBe(false);
  });
});

describe('roleChangeError', () => {
  it('blocks changing your own role', () => {
    expect(roleChangeError('a', 'a')).toBeTruthy();
  });
  it('allows changing someone else', () => {
    expect(roleChangeError('a', 'b')).toBeNull();
  });
});

describe('roleForNewUser', () => {
  it('makes the first account an admin', () => {
    expect(roleForNewUser(0)).toBe('ADMIN');
  });
  it('makes later sign-ups read-only viewers', () => {
    expect(roleForNewUser(1)).toBe('VIEWER');
    expect(roleForNewUser(42)).toBe('VIEWER');
  });
});
