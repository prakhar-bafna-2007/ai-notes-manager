import { desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { notes } from "@/lib/db/schema";
import {
  type ActionItem,
  type StructuredNote,
  ActionItemSchema,
} from "@/lib/note-schema";

export type NoteDTO = {
  id: string;
  title: string;
  summary: string;
  bullets: string[];
  actionItems: ActionItem[];
  themes: string[];
  highlight: string | null;
  transcript: string;
  createdAt: Date;
};

function parseActionItemsJson(json: string): ActionItem[] {
  const raw = JSON.parse(json) as unknown[];
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    const o = item as Record<string, unknown>;
    const due =
      typeof o.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(o.dueDate)
        ? o.dueDate
        : null;
    const parsed = ActionItemSchema.safeParse({
      task: String(o.task ?? ""),
      owner: String(o.owner ?? "Unassigned"),
      status: String(o.status ?? "To Do"),
      dueDate: due,
    });
    return parsed.success
      ? parsed.data
      : {
          task: String(o.task ?? "Task"),
          owner: "Unassigned",
          status: "To Do",
          dueDate: null as string | null,
        };
  });
}

function rowToDto(row: typeof notes.$inferSelect): NoteDTO {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    bullets: JSON.parse(row.bulletsJson) as string[],
    actionItems: parseActionItemsJson(row.actionsJson),
    themes: JSON.parse(row.themesJson) as string[],
    highlight: row.highlight,
    transcript: row.transcript,
    createdAt:
      row.createdAt instanceof Date ? row.createdAt : new Date(row.createdAt),
  };
}

export async function insertNote(
  transcript: string,
  structured: StructuredNote,
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(notes).values({
    id,
    title: structured.title,
    summary: structured.summary,
    bulletsJson: JSON.stringify(structured.bullets),
    actionsJson: JSON.stringify(structured.actionItems),
    themesJson: JSON.stringify(structured.themes),
    highlight: structured.aiHighlight,
    transcript,
    createdAt: now,
  });
  return id;
}

export async function listNotes(query?: string): Promise<NoteDTO[]> {
  const q = query?.trim();
  let rows: (typeof notes.$inferSelect)[];
  if (q) {
    const pattern = `%${q}%`;
    rows = await db
      .select()
      .from(notes)
      .where(
        or(
          ilike(notes.title, pattern),
          ilike(notes.summary, pattern),
          ilike(notes.transcript, pattern),
        ),
      )
      .orderBy(desc(notes.createdAt));
  } else {
    rows = await db.select().from(notes).orderBy(desc(notes.createdAt));
  }
  return rows.map(rowToDto);
}

/** All notes (newest first), unique theme labels, then optional tag + text filters (in memory). */
export async function listNotesForLibrary(filters: {
  search?: string;
  tag?: string;
}): Promise<{ notes: NoteDTO[]; libraryTags: string[] }> {
  const rows = await db.select().from(notes).orderBy(desc(notes.createdAt));
  const all = rows.map(rowToDto);

  const tagMap = new Map<string, string>();
  for (const n of all) {
    for (const raw of n.themes) {
      const t = raw.trim();
      if (!t) continue;
      const key = t.toLowerCase();
      if (!tagMap.has(key)) tagMap.set(key, t);
    }
  }
  const libraryTags = [...tagMap.values()].sort((a, b) =>
    a.toLowerCase().localeCompare(b.toLowerCase()),
  );

  let result = all;
  const tagFilter = filters.tag?.trim();
  if (tagFilter) {
    const tl = tagFilter.toLowerCase();
    result = result.filter((n) =>
      n.themes.some((t) => t.trim().toLowerCase() === tl),
    );
  }
  const search = filters.search?.trim();
  if (search) {
    const low = search.toLowerCase();
    result = result.filter(
      (n) =>
        n.title.toLowerCase().includes(low) ||
        n.summary.toLowerCase().includes(low) ||
        n.transcript.toLowerCase().includes(low),
    );
  }
  return { notes: result, libraryTags };
}

export async function getNoteById(id: string): Promise<NoteDTO | null> {
  const rows = await db
    .select()
    .from(notes)
    .where(eq(notes.id, id))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  return rowToDto(row);
}

export async function updateNoteActionItems(
  id: string,
  actionItems: ActionItem[],
): Promise<boolean> {
  const normalized = actionItems.map((a) =>
    ActionItemSchema.parse({
      task: a.task,
      owner: a.owner,
      status: a.status,
      dueDate: a.dueDate ?? null,
    }),
  );
  const json = JSON.stringify(normalized);
  const updated = await db
    .update(notes)
    .set({ actionsJson: json })
    .where(eq(notes.id, id))
    .returning({ id: notes.id });
  if (updated.length > 0) return true;
  const rows = await db
    .select()
    .from(notes)
    .where(eq(notes.id, id))
    .limit(1);
  const row = rows[0];
  return row?.actionsJson === json;
}
