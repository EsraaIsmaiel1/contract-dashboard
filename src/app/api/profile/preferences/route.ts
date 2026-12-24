import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireOwnAccount } from '@/lib/requireAuth';
import { preferencesUpdateSchema } from '@/lib/validations/profile';

const select = {
  emailNotifications: true,
  pushNotifications: true,
  contractUpdates: true,
  weeklyReport: true,
  theme: true,
  language: true,
  dateFormat: true,
  timezone: true,
} as const;

export async function GET() {
  const [user, errorRes] = await requireAuth();
  if (errorRes) return errorRes;

  // Users created before preferences existed have no row yet; create it with the schema defaults.
  const prefs = await prisma.userPreference.upsert({
    where: { userId: user.id },
    create: { userId: user.id },
    update: {},
    select,
  });
  return NextResponse.json(prefs);
}

export async function PATCH(req: Request) {
  const [user, errorRes] = await requireOwnAccount();
  if (errorRes) return errorRes;

  const parsed = preferencesUpdateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0].message }, { status: 400 });
  }

  const prefs = await prisma.userPreference.upsert({
    where: { userId: user.id },
    create: { userId: user.id, ...parsed.data },
    update: parsed.data,
    select,
  });
  return NextResponse.json(prefs);
}
