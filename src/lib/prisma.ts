import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const globalForPrisma = global as unknown as {
  prisma: PrismaClient;
};

// Production uses the pooled string (direct connections are capped low); migrations use DATABASE_URL via prisma.config.ts.
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL!,
});

export const prisma = globalForPrisma.prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
