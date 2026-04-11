import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import fs from "fs";
import path from "path";
import * as schema from "./schema";

function resolveDatabaseUrl(): string {
  const fromEnv =
    process.env.TURSO_DATABASE_URL ?? process.env.DATABASE_URL;
  if (fromEnv) return fromEnv;
  const localPath = path.join(process.cwd(), "data", "notes.db");
  fs.mkdirSync(path.dirname(localPath), { recursive: true });
  return `file:${localPath}`;
}

function resolveAuthToken(): string | undefined {
  const t =
    process.env.TURSO_AUTH_TOKEN ?? process.env.DATABASE_AUTH_TOKEN;
  if (!t) return undefined;
  return t;
}

const globalForDb = globalThis as unknown as {
  libsqlClient?: Client;
  drizzleDb?: LibSQLDatabase<typeof schema>;
};

function getClient(): Client {
  if (!globalForDb.libsqlClient) {
    globalForDb.libsqlClient = createClient({
      url: resolveDatabaseUrl(),
      authToken: resolveAuthToken(),
    });
  }
  return globalForDb.libsqlClient;
}

export const db = (() => {
  if (!globalForDb.drizzleDb) {
    globalForDb.drizzleDb = drizzle(getClient(), { schema });
  }
  return globalForDb.drizzleDb;
})();

export { schema };
