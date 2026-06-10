// lib/db.ts - Database client (暂时禁用，MVP后启用)
// Prisma客户端将在运行`npx prisma generate`后生成

export const prisma = null;

// MVP后启用：
// import { PrismaClient } from '@prisma/client';
// 
// const globalForPrisma = globalThis as unknown as {
//   prisma: PrismaClient | undefined;
// };
// 
// export const prisma = globalForPrisma.prisma ?? new PrismaClient();
// 
// if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
