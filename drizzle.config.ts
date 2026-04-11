import { defineConfig } from "drizzle-kit";

const url =
  process.env.DATABASE_URL ??
  process.env.POSTGRES_URL ??
  "postgresql://user:pass@localhost:5432/placeholder";

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url },
});
