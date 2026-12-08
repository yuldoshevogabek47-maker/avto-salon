import { PrismaClient } from "@prisma/client";

// Bitta umumiy Prisma ulanishi (SQLite fayliga: DATABASE_URL=file:./dev.db)
export const prisma = new PrismaClient();
