import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const notes = sqliteTable("notes", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  bulletsJson: text("bullets_json").notNull(),
  actionsJson: text("actions_json").notNull(),
  themesJson: text("themes_json").notNull(),
  highlight: text("highlight"),
  transcript: text("transcript").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
});

export type NoteRow = typeof notes.$inferSelect;
