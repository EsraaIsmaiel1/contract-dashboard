import { cookies } from 'next/headers';
import { verifyToken } from './jwt';
import { prisma } from './prisma';

export async function getCurrentUser() {
  const token = (await cookies()).get('token')?.value;
  if (!token) return null;

  try {
    const decoded = verifyToken(token);

    return await prisma.user.findUnique({
      where: { id: decoded.userId },
    });
  } catch {
    return null;
  }
}
