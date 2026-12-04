import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient; prismaClass?: typeof PrismaClient };

// Reuse the client across hot reloads, unless `prisma generate` replaced the client class: an old
// instance lacks new models and fields (e.g. `db.lostReport` undefined until a server restart).
export const db =
  g.prisma && g.prismaClass === PrismaClient
    ? g.prisma
    : new PrismaClient({
        adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
      });

if (process.env.NODE_ENV !== "production") {
  g.prisma = db;
  g.prismaClass = PrismaClient;
}
