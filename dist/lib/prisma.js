"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const client_1 = require("@prisma/client");
const adapter_mariadb_1 = require("@prisma/adapter-mariadb");
const env_1 = require("../config/env");
if (!env_1.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set. Please check your .env file.");
}
const normalizedDatabaseUrl = env_1.env.DATABASE_URL.trim().replace(/^mysql:\/\//i, "mariadb://");
// MariaDB parser rejects empty-password marker like user:@host; normalize to user@host.
const sanitizedDatabaseUrl = normalizedDatabaseUrl.replace(/^(mariadb:\/\/[^:/?#]+):@/i, "$1@");
let adapter;
try {
    adapter = new adapter_mariadb_1.PrismaMariaDb(sanitizedDatabaseUrl);
}
catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    throw new Error(`Invalid DATABASE_URL for MariaDB adapter. Use format mariadb://user:password@host:port/database. Details: ${message}`);
}
exports.prisma = new client_1.PrismaClient({
    adapter,
});
//# sourceMappingURL=prisma.js.map