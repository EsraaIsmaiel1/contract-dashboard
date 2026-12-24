import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, forbiddenResponse } from '@/lib/requireAuth';
import { CURRENCIES, type Currency } from '@/lib/currency';

const schema = z.object({ currency: z.enum(Object.keys(CURRENCIES) as [Currency, ...Currency[]]) });

export async function GET() {
  const [, errorRes] = await requireAuth();
  if (errorRes) return errorRes;

  // No row until an admin changes something.
  const settings = await prisma.appSetting.findUnique({ where: { id: 1 } });
  return NextResponse.json({ currency: settings?.currency ?? 'usd' });
}

export async function PATCH(req: Request) {
  const [user, errorRes] = await requireAuth();
  if (errorRes) return errorRes;
  if (user.role !== 'ADMIN') return forbiddenResponse('Only an admin can change the currency');

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: 'Unknown currency' }, { status: 400 });
  }

  const settings = await prisma.appSetting.upsert({
    where: { id: 1 },
    create: parsed.data,
    update: parsed.data,
  });
  return NextResponse.json({ currency: settings.currency });
}
