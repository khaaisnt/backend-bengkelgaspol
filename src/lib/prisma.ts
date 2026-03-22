import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { env } from "../config/env";

if (!env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Please check your .env file.");
}

const normalizedDatabaseUrl = env.DATABASE_URL.trim().replace(
  /^mysql:\/\//i,
  "mariadb://",
);

// MariaDB parser rejects empty-password marker like user:@host; normalize to user@host.
const sanitizedDatabaseUrl = normalizedDatabaseUrl.replace(
  /^(mariadb:\/\/[^:/?#]+):@/i,
  "$1@",
);

let adapter: PrismaMariaDb;

try {
  adapter = new PrismaMariaDb(sanitizedDatabaseUrl);
} catch (error) {
  const message = error instanceof Error ? error.message : "Unknown error";
  throw new Error(
    `Invalid DATABASE_URL for MariaDB adapter. Use format mariadb://user:password@host:port/database. Details: ${message}`,
  );
}

export const prisma = new PrismaClient({
  adapter,
});
