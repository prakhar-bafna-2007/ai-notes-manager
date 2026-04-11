import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

function getConnectionString(): string {
  const url =
    process.env.DATABASE_URL?.trim() ??
    process.env.POSTGRES_URL?.trim() ??
    process.env.POSTGRES_PRISMA_URL?.trim();
  if (!url) {
    throw new Error(
      "Missing DATABASE_URL or POSTGRES_URL. Add your Neon connection string from Vercel or Neon to .env.local and to Vercel project env.",
    );
  }
  return url;
}

const globalForDb = globalThis as unknown as {
  neonDb?: NeonHttpDatabase<typeof schema>;
};

function getDrizzle(): NeonHttpDatabase<typeof schema> {
  if (!globalForDb.neonDb) {
    globalForDb.neonDb = drizzle(getConnectionString(), { schema });
  }
  return globalForDb.neonDb;
}

/** Real Drizzle instance for migrator (avoids passing the lazy `db` proxy). */
export function getDatabaseForMigrate(): NeonHttpDatabase<typeof schema> {
  return getDrizzle();
}

/**
 * Lazy proxy so importing this module does not throw during `next build` when env is absent.
 * The first query throws if DATABASE_URL / POSTGRES_URL is missing.
 */
export const db = new Proxy({} as NeonHttpDatabase<typeof schema>, {
  get(_target, prop, receiver) {
    const real = getDrizzle();
    const value = Reflect.get(real, prop, receiver);
    if (typeof value === "function") {
      return value.bind(real);
    }
    return value;
  },
});

export { schema };
