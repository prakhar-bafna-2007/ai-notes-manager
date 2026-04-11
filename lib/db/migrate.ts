import { migrate } from "drizzle-orm/libsql/migrator";
import fs from "fs";
import path from "path";
import { db } from "./index";

let migrated = false;

/** Run Drizzle migrations once per server process (idempotent via __drizzle_migrations). */
export async function runMigrations(): Promise<void> {
  if (migrated) return;
  const folder = path.join(process.cwd(), "drizzle");
  if (!fs.existsSync(path.join(folder, "meta", "_journal.json"))) {
    return;
  }
  await migrate(db, { migrationsFolder: folder });
  migrated = true;
}
