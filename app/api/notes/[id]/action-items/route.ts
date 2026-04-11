import { getNoteById, updateNoteActionItems } from "@/lib/notes/repo";
import { ActionItemSchema } from "@/lib/note-schema";
import { NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";

const PatchBodySchema = z.object({
  actionItems: z.array(ActionItemSchema),
});

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Ctx) {
  const { id } = await context.params;
  if (!(await getNoteById(id))) {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = PatchBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid action items payload" },
      { status: 400 },
    );
  }

  const ok = await updateNoteActionItems(id, parsed.data.actionItems);
  if (!ok) {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
