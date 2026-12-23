import { prisma } from './prisma';

/** Sends one notification to each user, skipping anyone who turned off contract updates. */
export async function notify(userIds: string[], text: string, contractId: string) {
  if (userIds.length === 0) return;
  const optedOut = await prisma.userPreference.findMany({
    where: { userId: { in: userIds }, contractUpdates: false },
    select: { userId: true },
  });
  const skip = new Set(optedOut.map((p) => p.userId));
  const recipients = userIds.filter((id) => !skip.has(id));
  if (recipients.length === 0) return;
  await prisma.notification.createMany({
    data: recipients.map((userId) => ({ userId, text, contractId })),
  });
}

/** Tells every admin except the person who did it that a contract is waiting for review. */
export async function notifyAdminsOfPending(
  actor: { id: string; name: string },
  clientName: string,
  contractId: string,
) {
  const admins = await prisma.user.findMany({
    where: { role: 'ADMIN', id: { not: actor.id } },
    select: { id: true },
  });
  await notify(
    admins.map((a) => a.id),
    `${actor.name} submitted the ${clientName} contract for review`,
    contractId,
  );
}
