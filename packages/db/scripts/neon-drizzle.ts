import { spawn } from "node:child_process";
import { Resolver } from "node:dns/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const command = process.argv[2];
if (command !== "migrate" && command !== "studio") {
  throw new Error("Expected migrate or studio.");
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required.");
const hostname = new URL(connectionString).hostname;
if (!hostname.endsWith(".neon.tech")) {
  throw new Error("DATABASE_URL must point to a Neon endpoint.");
}

const resolver = new Resolver();
resolver.setServers(["1.1.1.1", "8.8.8.8"]);
const [address] = await resolver.resolve4(hostname);
if (!address) throw new Error("The Neon endpoint did not resolve to an IPv4 address.");

const databaseDirectory = fileURLToPath(new URL("..", import.meta.url));
const child = spawn(
  "node",
  [
    resolve(databaseDirectory, "node_modules/drizzle-kit/bin.cjs"),
    command,
    "--config",
    "drizzle.neon.config.ts",
    ...process.argv.slice(3),
  ],
  {
    cwd: databaseDirectory,
    env: { ...process.env, NEON_IP: address },
    stdio: "inherit",
  },
);

process.exitCode = await new Promise<number>((resolveExit, reject) => {
  child.once("exit", (code) => resolveExit(code ?? 1));
  child.once("error", reject);
});
