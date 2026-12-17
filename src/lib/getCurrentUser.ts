import { cookies } from 'next/headers';
import { verifyToken } from './jwt';
import { prisma } from './prisma';

export async function getCurrentUser() {
  const token = (await cookies()).get('token')?.value;
  if (!token) return null;

  try {
    const decoded = verifyToken(token);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });
    // A password change or reset bumps tokenVersion, which signs out every older token.
    return user && user.tokenVersion === decoded.tokenVersion ? user : null;
  } catch {
    return null;
  }
}
