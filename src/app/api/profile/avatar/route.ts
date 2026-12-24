import { NextResponse } from 'next/server';
import { del, put } from '@vercel/blob';
import { prisma } from '@/lib/prisma';
import { requireOwnAccount } from '@/lib/requireAuth';
import { imageExtension, MAX_AVATAR_BYTES } from '@/lib/imageType';

const fail = (message: string, status = 400) => NextResponse.json({ message }, { status });

const configured = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

// A leftover file is harmless, so a failed delete must not fail the request.
const remove = (url: string | null) =>
  url ? del(url).catch((e) => console.error('avatar delete failed', e)) : undefined;

async function currentAvatar(userId: string) {
  const { avatarUrl } = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { avatarUrl: true },
  });
  return avatarUrl;
}

export async function POST(req: Request) {
  const [user, errorRes] = await requireOwnAccount();
  if (errorRes) return errorRes;
  if (!configured()) return fail('Photo upload is not set up on this server', 503);

  const file = (await req.formData().catch(() => null))?.get('file');
  if (!(file instanceof File)) return fail('Choose an image');
  if (file.size > MAX_AVATAR_BYTES) return fail('The image must be 2 MB or smaller');
  const bytes = Buffer.from(await file.arrayBuffer());
  const extension = imageExtension(bytes);
  if (!extension) return fail('Use a PNG, JPEG or WebP image');

  const previous = await currentAvatar(user.id);
  const { url } = await put(`avatars/${user.id}.${extension}`, bytes, {
    access: 'public',
    addRandomSuffix: true,
  });
  await prisma.user.update({ where: { id: user.id }, data: { avatarUrl: url } });
  await remove(previous);
  return NextResponse.json({ avatarUrl: url });
}

export async function DELETE() {
  const [user, errorRes] = await requireOwnAccount();
  if (errorRes) return errorRes;

  const previous = await currentAvatar(user.id);
  await prisma.user.update({ where: { id: user.id }, data: { avatarUrl: null } });
  await remove(previous);
  return NextResponse.json({ avatarUrl: null });
}
