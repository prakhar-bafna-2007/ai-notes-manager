import OpenAI from "openai";
import { zodResponseFormat } from "openai/helpers/zod";
import { StructuredNoteSchema, type StructuredNote } from "@/lib/note-schema";

const SYSTEM = `You transform voice transcripts into structured notes for professionals.
Rules:
- English only. Remove filler words (um, uh, like) from summary, bullets, and action text — keep meaning faithful to the transcript.
- title: short, specific, title case feel (no quotes).
- summary: 1–2 sentences, polished prose.
- bullets: 3–8 concise bullets for key ideas; no duplicates.
- actionItems: concrete tasks only; owner as initials (e.g. JD) or "Unassigned" if unknown; status one of: To Do, In Progress, Done (pick best fit); dueDate as YYYY-MM-DD if the transcript implies a deadline or date, otherwise JSON null.
- themes: 2–6 short lowercase tags (e.g. architecture, security).
- aiHighlight: one memorable quote or pivot (one sentence), or JSON null if nothing stands out.`;

export async function structureFromTranscript(
  transcript: string,
): Promise<StructuredNote> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not set");
  }
  const openai = new OpenAI({ apiKey });

  const completion = await openai.chat.completions.parse({
    model: "gpt-4o",
    messages: [
      { role: "system", content: SYSTEM },
      {
        role: "user",
        content: `Transcript:\n\n${transcript}`,
      },
    ],
    response_format: zodResponseFormat(StructuredNoteSchema, "structured_note"),
  });

  const parsed = completion.choices[0]?.message?.parsed;
  if (!parsed) {
    throw new Error("Model returned no structured note");
  }
  return parsed;
}

export async function transcribeAudio(file: File): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not set");
  }
  const openai = new OpenAI({ apiKey });

  const transcription = await openai.audio.transcriptions.create({
    file,
    model: "whisper-1",
    language: "en",
  });

  return transcription.text;
}
