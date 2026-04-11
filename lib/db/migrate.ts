import { migrate } from "drizzle-orm/neon-http/migrator";
import fs from "fs";
import path from "path";
import { getDatabaseForMigrate } from "./index";

let migrated = false;

/** Run Drizzle migrations once per server process. */
export async function runMigrations(): Promise<void> {
  if (migrated) return;
  const folder = path.join(process.cwd(), "drizzle");
  if (!fs.existsSync(path.join(folder, "meta", "_journal.json"))) {
    return;
  }
  await migrate(getDatabaseForMigrate(), { migrationsFolder: folder });
  migrated = true;
}
