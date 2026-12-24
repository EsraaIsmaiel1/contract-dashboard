// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { base32Encode, generateRecoveryCodes, hashRecoveryCode, totpAt, verifyTotp } from './totp';

// The RFC 6238 test key.
const secret = base32Encode(Buffer.from('12345678901234567890'));

describe('totp', () => {
  it('matches the RFC 6238 SHA-1 vectors', () => {
    expect(secret).toBe('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
    expect(totpAt(secret, Math.floor(59 / 30))).toBe('287082');
    expect(totpAt(secret, Math.floor(1111111109 / 30))).toBe('081804');
    expect(totpAt(secret, Math.floor(2000000000 / 30))).toBe('279037');
  });

  it('allows one step of drift and no more', () => {
    const now = 90_000; // step 3
    expect(verifyTotp(secret, totpAt(secret, 2), null, now)).toBe(2);
    expect(verifyTotp(secret, totpAt(secret, 4), null, now)).toBe(4);
    expect(verifyTotp(secret, totpAt(secret, 5), null, now)).toBeNull();
  });

  it('accepts a code only once', () => {
    expect(verifyTotp(secret, totpAt(secret, 3), 3, 90_000)).toBeNull();
    expect(verifyTotp(secret, '12345', null, 90_000)).toBeNull();
  });

  it('makes distinct recovery codes that hash the same however they are typed', () => {
    const codes = generateRecoveryCodes();
    expect(new Set(codes).size).toBe(8);
    expect(hashRecoveryCode(` ${codes[0].toUpperCase()} `)).toBe(hashRecoveryCode(codes[0]));
  });
});
