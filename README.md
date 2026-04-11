# MONOLITH (web)

Voice → Whisper transcription → GPT-4o structured notes. SQLite via Drizzle (`data/notes.db`).

## Setup

1. Copy `.env.example` to `.env.local` and set `OPENAI_API_KEY`.
2. Apply the database schema: `npm run db:push`
3. Dev server: `npm run dev` (open [http://localhost:3000](http://localhost:3000))

## Scripts

- `npm run db:push` — sync schema to SQLite
- `npm run db:studio` — open Drizzle Studio (optional)

Use **Record** to capture audio (microphone permission required). After processing, you are redirected to the note detail page with summary, bullets, action table, themes, and original transcript.
