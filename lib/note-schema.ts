import { z } from "zod";

export const ActionItemSchema = z.object({
  task: z.string(),
  owner: z.string(),
  status: z.string(),
  /** YYYY-MM-DD when known from the transcript, else null */
  dueDate: z.string().nullable(),
});

export const StructuredNoteSchema = z.object({
  title: z.string(),
  summary: z.string(),
  bullets: z.array(z.string()),
  actionItems: z.array(ActionItemSchema),
  themes: z.array(z.string()),
  /** OpenAI structured outputs: optional keys must use `.nullable()`, not `.optional()` alone. */
  aiHighlight: z.string().nullable(),
});

export type StructuredNote = z.infer<typeof StructuredNoteSchema>;
export type ActionItem = z.infer<typeof ActionItemSchema>;
