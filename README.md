# MONOLITH

Voice notes app that records audio, transcribes it with Whisper, and turns the transcript into structured notes with GPT-4o. Notes, action items, themes, highlights, and transcripts are stored in Neon Postgres through Drizzle.

## Requirements

- Node.js 20+
- A Neon Postgres connection string
- An OpenAI API key

## Setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local`.
3. Set `DATABASE_URL` (or `POSTGRES_URL`) to your Neon connection string.
4. Set `OPENAI_API_KEY`.
5. Apply the schema: `npm run db:push`
6. Start the dev server: `npm run dev`

Open [http://localhost:3000](http://localhost:3000) after the dev server starts.

## App Routes

- `/` - notes library with search and theme filtering
- `/record` - microphone capture and AI note processing
- `/notes/[id]` - note detail with summary, action items, themes, highlight, and transcript
- `/insights` - theme and task summary across the note library

Use the record screen to capture audio. After processing, the app redirects to the note detail page.

## Scripts

- `npm run dev` - start the local Next.js dev server
- `npm run build` - create a production build
- `npm run start` - start the production server
- `npm run lint` - run ESLint
- `npm run db:push` - push the Drizzle schema to Neon
- `npm run db:generate` - generate Drizzle SQL migrations
- `npm run db:studio` - open Drizzle Studio
- `npm run verify:routes` - verify the main routes against `BASE_URL` or `http://127.0.0.1:3000`
- `npm run smoke` - build and run the route smoke test

## Deployment

See [`DEPLOY.md`](DEPLOY.md) for Vercel and Neon deployment notes.
