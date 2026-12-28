import { isIP } from "node:net";
import { defineConfig } from "drizzle-kit";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required for Neon Studio.");

const databaseUrl = new URL(connectionString);
if (!databaseUrl.hostname.endsWith(".neon.tech")) {
  throw new Error("DATABASE_URL must point to a Neon endpoint.");
}

const address = process.env.NEON_IP;
if (!address || isIP(address) !== 4) {
  throw new Error("NEON_IP must be a publicly resolved IPv4 address for the Neon endpoint.");
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/schema/index.ts",
  out: "./drizzle",
  dbCredentials: {
    host: address,
    port: Number(databaseUrl.port || 5432),
    user: decodeURIComponent(databaseUrl.username),
    password: decodeURIComponent(databaseUrl.password),
    database: decodeURIComponent(databaseUrl.pathname.slice(1)),
    ssl: { servername: databaseUrl.hostname, rejectUnauthorized: true },
  },
});
