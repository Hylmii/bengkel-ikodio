import { PrismaClient } from "@prisma/client";

// Instance tunggal Prisma Client untuk seluruh monorepo.
// Pakai pola global agar di mode development (hot reload) tidak terjadi
// kebocoran koneksi karena modul di-reimport berulang.
const globalUntukPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalUntukPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalUntukPrisma.prisma = prisma;
}

export * from "@prisma/client";
