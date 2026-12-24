import { prisma } from './prisma';
import { notify } from './notify';
import { formatDate } from './formatDate';

export const ENDING_SOON_DAYS = 30;

/** Tells each owner, once, that an approved contract ends within 30 days. Returns how many. */
export async function notifyEndingSoon(now = new Date()) {
  // End dates are stored as midnight UTC, so compare from the start of today.
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const until = new Date(today.getTime() + ENDING_SOON_DAYS * 86_400_000);

  const contracts = await prisma.contract.findMany({
    where: {
      status: 'APPROVED',
      endDate: { gte: today, lte: until },
      endingSoonNotifiedAt: null,
    },
    select: { id: true, createdById: true, endDate: true, client: { select: { name: true } } },
  });

  let sent = 0;
  const failures: unknown[] = [];
  for (const contract of contracts) {
    // Claim before sending: a schedule can be delivered twice.
    const claim = await prisma.contract.updateMany({
      where: { id: contract.id, endDate: contract.endDate, endingSoonNotifiedAt: null },
      data: { endingSoonNotifiedAt: now },
    });
    if (claim.count === 0) continue;

    try {
      await notify(
        [contract.createdById],
        `The ${contract.client.name} contract ends on ${formatDate(contract.endDate, 'mdy', 'UTC')}`,
        contract.id,
      );
      sent++;
    } catch (error) {
      await prisma.contract.updateMany({
        where: { id: contract.id },
        data: { endingSoonNotifiedAt: null },
      });
      failures.push(error);
    }
  }
  if (failures.length > 0) throw failures[0];
  return sent;
}
