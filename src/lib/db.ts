import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

declare global {
  // eslint-disable-next-line no-var
  var _dbClient: ReturnType<typeof postgres> | undefined;
}

function getClient() {
  if (process.env.NODE_ENV === "production") {
    return postgres(process.env.DATABASE_URL!);
  }

  // Reuse the client across HMR reloads in development
  if (!globalThis._dbClient) {
    globalThis._dbClient = postgres(process.env.DATABASE_URL!);
  }
  return globalThis._dbClient;
}

const client = getClient();
export const db = drizzle(client, { schema });
