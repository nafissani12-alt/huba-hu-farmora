import { PrismaClient } from "@prisma/client";

// Singleton — prevents exhausting DB connections in Next.js dev hot-reload.
// If the client was not generated or env vars are missing, export null and
// let callers fall back gracefully instead of crashing the whole app.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient | null };

function createPrismaClient(): PrismaClient | null {
  try {
    return new PrismaClient();
  } catch {
    return null;
  }
}

export const prisma: PrismaClient | null =
  globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
