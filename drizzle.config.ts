import { defineConfig } from "drizzle-kit";

const tursoUrl = process.env.TURSO_DATABASE_URL ?? process.env.DATABASE_URL;
const isRemote =
  tursoUrl?.startsWith("libsql://") ||
  tursoUrl?.startsWith("https://") ||
  tursoUrl?.startsWith("wss://");

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: isRemote ? "turso" : "sqlite",
  dbCredentials: isRemote
    ? {
        url: tursoUrl!,
        authToken: process.env.TURSO_AUTH_TOKEN ?? "",
      }
    : { url: "file:./data/notes.db" },
});
