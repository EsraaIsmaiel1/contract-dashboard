import { NextResponse } from 'next/server';
import * as bcrypt from 'bcrypt';
import QRCode from 'qrcode';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireOwnAccount } from '@/lib/requireAuth';
import { setSessionCookie } from '@/lib/jwt';
import { consumeSecondFactor } from '@/lib/twoFactor';
import { lockIfSpent, refundAttempt, reserveAttempt } from '@/lib/loginLockout';
import {
  generateRecoveryCodes,
  generateSecret,
  hashRecoveryCode,
  otpauthUrl,
  verifyTotp,
} from '@/lib/totp';

const fail = (message: string, status = 400) => NextResponse.json({ message }, { status });

async function body(req: Request) {
  const data = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  return {
    password: typeof data.password === 'string' ? data.password : '',
    code: typeof data.code === 'string' ? data.code.trim() : '',
  };
}

async function loadUser(guard = requireOwnAccount) {
  const [user, errorRes] = await guard();
  if (errorRes) return [null, errorRes] as const;
  return [await prisma.user.findUniqueOrThrow({ where: { id: user.id } }), null] as const;
}

const locked = () => fail('Too many failed attempts. Try again later.', 429);

async function wrong(userId: string, message: string) {
  await lockIfSpent(userId);
  return fail(message);
}

export async function GET() {
  const [user, errorRes] = await loadUser(requireAuth);
  if (errorRes) return errorRes;
  return NextResponse.json({
    enabled: user.totpEnabled,
    recoveryCodesLeft: user.recoveryCodes.length,
  });
}

/** Step 1: check the password and hand out a new secret. Nothing is enforced yet. */
export async function POST(req: Request) {
  const [user, errorRes] = await loadUser();
  if (errorRes) return errorRes;
  if (user.totpEnabled) return fail('Two-factor authentication is already on', 409);
  const { password } = await body(req);
  if (!(await reserveAttempt(user.id))) return locked();
  if (!(await bcrypt.compare(password, user.password))) {
    return wrong(user.id, 'Current password is incorrect');
  }
  await refundAttempt(user.id);

  const secret = generateSecret();
  const saved = await prisma.user.updateMany({
    where: { id: user.id, totpEnabled: false },
    data: { totpSecret: secret },
  });
  if (saved.count === 0) return fail('Two-factor authentication is already on', 409);
  return NextResponse.json({ secret, qr: await QRCode.toDataURL(otpauthUrl(secret, user.email)) });
}

/** Step 2: a code proves the app has the secret. Turns 2FA on and returns the recovery codes once. */
export async function PUT(req: Request) {
  const [user, errorRes] = await loadUser();
  if (errorRes) return errorRes;
  if (user.totpEnabled) return fail('Two-factor authentication is already on', 409);
  if (!user.totpSecret) return fail('Start the setup again');

  const { password, code } = await body(req);
  if (!(await reserveAttempt(user.id))) return locked();
  if (!(await bcrypt.compare(password, user.password))) {
    return wrong(user.id, 'Current password is incorrect');
  }
  const step = verifyTotp(user.totpSecret, code);
  if (step === null) {
    return wrong(user.id, 'That code is not valid. Check your device clock and try again.');
  }
  await refundAttempt(user.id);

  const recoveryCodes = generateRecoveryCodes();
  // Matches only the secret that was checked, so two requests can't both turn it on.
  const enabled = await prisma.user.updateMany({
    where: { id: user.id, totpEnabled: false, totpSecret: user.totpSecret },
    data: {
      totpEnabled: true,
      totpLastStep: step,
      recoveryCodes: recoveryCodes.map(hashRecoveryCode),
      // Signs out other sessions, which were opened without a second factor.
      tokenVersion: { increment: 1 },
    },
  });
  if (enabled.count === 0) return fail('The setup changed. Start again.', 409);

  const response = NextResponse.json({ recoveryCodes });
  setSessionCookie(response, { ...user, tokenVersion: user.tokenVersion + 1 });
  return response;
}

export async function DELETE(req: Request) {
  const [user, errorRes] = await loadUser();
  if (errorRes) return errorRes;
  if (!user.totpEnabled) return fail('Two-factor authentication is not on', 409);

  const { password, code } = await body(req);
  if (!(await reserveAttempt(user.id))) return locked();
  if (!(await bcrypt.compare(password, user.password))) {
    return wrong(user.id, 'Current password is incorrect');
  }
  if (!(await consumeSecondFactor(user, code))) return wrong(user.id, 'That code is not valid');
  await refundAttempt(user.id);

  await prisma.user.update({
    where: { id: user.id },
    data: { totpEnabled: false, totpSecret: null, totpLastStep: null, recoveryCodes: [] },
  });
  return NextResponse.json({ message: 'Two-factor authentication is off' });
}
