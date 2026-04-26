# MONOLITH (web)

Voice → Whisper transcription → GPT-4o structured notes. **Postgres (Neon)** via Drizzle and the Neon serverless driver. See [`DEPLOY.md`](DEPLOY.md) for Vercel + Neon.

## Setup

1. Copy `.env.example` to `.env.local`.
2. Set **`DATABASE_URL`** (or **`POSTGRES_URL`**) to your Neon connection string (from Vercel Storage or [Neon](https://neon.tech/)).
3. Set **`OPENAI_API_KEY`**.
4. Apply schema: `npm run db:push` (needs env URL) or rely on migrations on first deploy (`instrumentation.ts`).
5. Dev server: `npm run dev` → [http://localhost:3000](http://localhost:3000)

## Scripts

- `npm run db:push` — push schema to Neon (requires `DATABASE_URL` / `POSTGRES_URL`)
- `npm run db:generate` — generate Drizzle SQL migrations
- `npm run db:studio` — Drizzle Studio (optional)
- `npm run smoke` — production build + route smoke test

Use **Record** to capture audio (microphone permission required). After processing, you are redirected to the note detail page with summary, action items, themes, and transcript.

## Documentation

- [`docs/frontend.md`](docs/frontend.md) — frontend routes, shared components, data flow, styling conventions, and contribution notes.
