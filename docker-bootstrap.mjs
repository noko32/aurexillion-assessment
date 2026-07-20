import net from "node:net";
import { execSync } from "node:child_process";

const DB_URL = process.env.DATABASE_URL;
if (!DB_URL) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

// Parse host and port from the connection string
const url = new URL(DB_URL);
const host = url.hostname;
const port = parseInt(url.port || "5432", 10);

async function waitForDb(maxRetries = 30, intervalMs = 1000) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      await new Promise((resolve, reject) => {
        const socket = net.createConnection({ host, port }, () => {
          socket.end();
          resolve(undefined);
        });
        socket.on("error", reject);
        socket.setTimeout(2000, () => {
          socket.destroy();
          reject(new Error("timeout"));
        });
      });
      console.log(`Database is ready at ${host}:${port}`);
      return;
    } catch {
      console.log(`Waiting for database... (${i + 1}/${maxRetries})`);
      await new Promise((r) => setTimeout(r, intervalMs));
    }
  }
  throw new Error("Database did not become available in time");
}

async function main() {
  console.log("Starting bootstrap...");

  // 1. Wait for PostgreSQL to accept connections
  await waitForDb();

  // 2. Push schema migrations
  console.log("Running database migrations...");
  execSync("npx drizzle-kit push", { stdio: "inherit", env: process.env });

  // 3. Seed the database
  console.log("Seeding database...");
  execSync("npx tsx src/lib/run-seed.ts", { stdio: "inherit", env: process.env });

  // 4. Start the Next.js server
  console.log("Starting Next.js server...");
  const { default: startServer } = await import("./server.js");
}

main().catch((err) => {
  console.error("Bootstrap failed:", err);
  process.exit(1);
});
