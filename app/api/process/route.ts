import { insertNote } from "@/lib/notes/repo";
import { structureFromTranscript, transcribeAudio } from "@/lib/ai/structure-note";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const audio = formData.get("audio");
    if (!audio || !(audio instanceof File)) {
      return NextResponse.json(
        { error: "Missing audio file (field name: audio)" },
        { status: 400 },
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "Server missing OPENAI_API_KEY" },
        { status: 503 },
      );
    }

    const transcript = await transcribeAudio(audio);
    if (!transcript.trim()) {
      return NextResponse.json(
        { error: "Empty transcription — try speaking closer to the mic" },
        { status: 422 },
      );
    }

    const structured = await structureFromTranscript(transcript);
    const id = await insertNote(transcript, structured);

    return NextResponse.json({ id });
  } catch (e) {
    console.error(e);
    const message = e instanceof Error ? e.message : "Processing failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
