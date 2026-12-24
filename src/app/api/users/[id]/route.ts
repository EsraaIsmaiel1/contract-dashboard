import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, forbiddenResponse } from '@/lib/requireAuth';
import { roleChangeError, roleUpdateSchema } from '@/lib/validations/users';

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const [user, errorRes] = await requireAuth();
  if (errorRes) return errorRes;
  if (user.role !== 'ADMIN') return forbiddenResponse();

  const { id } = await params;
  const selfError = roleChangeError(user.id, id);
  if (selfError) return NextResponse.json({ message: selfError }, { status: 400 });

  const parsed = roleUpdateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { message: 'Role must be ADMIN, SALES, VIEWER, DEMO or PENDING' },
      { status: 400 },
    );
  }

  const exists = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return NextResponse.json({ message: 'User not found' }, { status: 404 });

  const updated = await prisma.user.update({
    where: { id },
    data: { role: parsed.data.role },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
  return NextResponse.json(updated);
}
