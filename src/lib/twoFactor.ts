import { prisma } from './prisma';
import { hashRecoveryCode, verifyTotp } from './totp';

type TwoFactorUser = {
  id: string;
  totpSecret: string | null;
  totpLastStep: number | null;
  recoveryCodes: string[];
};

/** Accepts an app code or a recovery code, and uses it up. */
export async function consumeSecondFactor(user: TwoFactorUser, code: string) {
  const trimmed = code.trim();
  const step = user.totpSecret
    ? verifyTotp(user.totpSecret, trimmed.replace(/\s/g, ''), user.totpLastStep)
    : null;

  if (step !== null) {
    // Conditional write: of two requests with the same code, only one wins.
    const used = await prisma.user.updateMany({
      where: { id: user.id, OR: [{ totpLastStep: null }, { totpLastStep: { lt: step } }] },
      data: { totpLastStep: step },
    });
    return used.count === 1;
  }

  const hash = hashRecoveryCode(trimmed);
  if (!user.recoveryCodes.includes(hash)) return false;
  const used = await prisma.user.updateMany({
    where: { id: user.id, recoveryCodes: { equals: user.recoveryCodes } },
    data: { recoveryCodes: user.recoveryCodes.filter((c) => c !== hash) },
  });
  return used.count === 1;
}
