import { PrismaClient } from "@prisma/client";

declare global {
  var __db: PrismaClient | undefined;
}

export const db: PrismaClient = globalThis.__db ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalThis.__db = db;
}
