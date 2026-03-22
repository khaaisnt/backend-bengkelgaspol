import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { env } from "../config/env";

if (!env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Please check your .env file.");
}

let adapter: PrismaMariaDb;

try {
  adapter = new PrismaMariaDb(env.DATABASE_URL.trim());
} catch (error) {
  const message = error instanceof Error ? error.message : "Unknown error";
  throw new Error(
    `Invalid DATABASE_URL for MySQL connection. Use format mysql://user:password@host:port/database. Details: ${message}`,
  );
}

export const prisma = new PrismaClient({
  adapter,
});
