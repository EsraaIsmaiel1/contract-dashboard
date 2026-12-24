import { describe, expect, it } from 'vitest';
import { passwordChangeSchema, preferencesUpdateSchema, profileUpdateSchema } from './profile';

describe('profileUpdateSchema', () => {
  it('trims text and stores empty optional fields as null', () => {
    const r = profileUpdateSchema.parse({ name: '  Ana  ', phone: '   ', bio: '' });
    expect(r).toEqual({ name: 'Ana', phone: null, bio: null });
  });

  it('drops fields a user must not set, like role or password', () => {
    const r = profileUpdateSchema.parse({ name: 'Ana', role: 'ADMIN', password: 'x' });
    expect(r).toEqual({ name: 'Ana' });
  });

  it('rejects a blank name and a bad email', () => {
    expect(profileUpdateSchema.safeParse({ name: '  ' }).success).toBe(false);
    expect(profileUpdateSchema.safeParse({ email: 'nope' }).success).toBe(false);
  });
});

describe('preferencesUpdateSchema', () => {
  it('accepts known values and rejects unknown ones', () => {
    expect(
      preferencesUpdateSchema.safeParse({ theme: 'dark', contractUpdates: true }).success,
    ).toBe(true);
    expect(preferencesUpdateSchema.safeParse({ theme: 'neon' }).success).toBe(false);
    expect(preferencesUpdateSchema.safeParse({ contractUpdates: 'yes' }).success).toBe(false);
  });
});

describe('passwordChangeSchema', () => {
  it('requires the current password and a new one of 6+ characters', () => {
    expect(
      passwordChangeSchema.safeParse({ currentPassword: '', newPassword: 'abcdef' }).success,
    ).toBe(false);
    expect(
      passwordChangeSchema.safeParse({ currentPassword: 'x', newPassword: 'abc' }).success,
    ).toBe(false);
    expect(
      passwordChangeSchema.safeParse({ currentPassword: 'x', newPassword: 'abcdef' }).success,
    ).toBe(true);
  });
});

describe('timezone preference', () => {
  it('accepts auto and real IANA zones', () => {
    expect(preferencesUpdateSchema.safeParse({ timezone: 'auto' }).success).toBe(true);
    expect(preferencesUpdateSchema.safeParse({ timezone: 'Africa/Cairo' }).success).toBe(true);
  });
  it('rejects the old codes and made-up zones', () => {
    expect(preferencesUpdateSchema.safeParse({ timezone: 'pst' }).success).toBe(false);
    expect(preferencesUpdateSchema.safeParse({ timezone: 'Mars/Olympus' }).success).toBe(false);
  });
});

describe('language', () => {
  it('is no longer a preference anyone can save', () => {
    expect(preferencesUpdateSchema.parse({ language: 'fr' })).toEqual({});
  });
});

describe('channel switches', () => {
  it('are no longer preferences anyone can save', () => {
    const old = { emailNotifications: true, pushNotifications: true, weeklyReport: true };
    expect(preferencesUpdateSchema.parse(old)).toEqual({});
  });
});
