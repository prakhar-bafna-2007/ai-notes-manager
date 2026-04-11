# MONOLITH (web)

Voice → Whisper transcription → GPT-4o structured notes. **libSQL** via Drizzle (local `data/notes.db` or [Turso](https://turso.tech/) on Vercel — see [`DEPLOY.md`](DEPLOY.md)).

## Setup

1. Copy `.env.example` to `.env.local` and set `OPENAI_API_KEY`.
2. Apply the database schema: `npm run db:push` (local file DB) or run migrations on Turso (see `DEPLOY.md`).
3. Dev server: `npm run dev` (open [http://localhost:3000](http://localhost:3000))

## Scripts

- `npm run db:push` — sync schema to local SQLite file
- `npm run db:generate` — generate Drizzle migrations
- `npm run db:studio` — open Drizzle Studio (optional)
- `npm run smoke` — production build + route smoke test

Use **Record** to capture audio (microphone permission required). After processing, you are redirected to the note detail page with summary, action items, themes, and transcript.
