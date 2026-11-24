import { PrismaClient } from "@prisma/client";

const prismaLogLevels = process.env.NODE_ENV === "development"
  ? ["warn", "error"] as const
  : ["error"] as const;

export const prisma = new PrismaClient({
  log: [...prismaLogLevels],
});
