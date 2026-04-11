import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const notes = pgTable("notes", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  bulletsJson: text("bullets_json").notNull(),
  actionsJson: text("actions_json").notNull(),
  themesJson: text("themes_json").notNull(),
  highlight: text("highlight"),
  transcript: text("transcript").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull(),
});

export type NoteRow = typeof notes.$inferSelect;
