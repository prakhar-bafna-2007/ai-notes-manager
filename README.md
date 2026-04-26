# AI Notes Manager

AI Notes Manager is a Next.js app that turns voice recordings into searchable,
structured notes. Record audio in the browser, send it through OpenAI Whisper for
transcription, use GPT-4o to extract summaries and action items, and store the
result in Neon Postgres with Drizzle.

## Features

- Browser-based voice capture with microphone permissions.
- OpenAI Whisper transcription via `/api/process`.
- GPT-4o structured output for titles, summaries, bullets, action items, themes,
  and highlights.
- Notes library with search and tag filtering.
- Note detail pages with editable action-item statuses.
- Insights page for recent activity, themes, and open tasks.
- Neon Postgres persistence through Drizzle ORM.

## Tech stack

- Next.js 16 with the App Router
- React 19
- Tailwind CSS 4
- OpenAI SDK
- Drizzle ORM
- Neon serverless Postgres
- Zod for AI response validation

## Getting started

### Prerequisites

- Node.js 20 or newer
- A Neon Postgres database
- An OpenAI API key

### Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment template:

   ```bash
   cp .env.example .env.local
   ```

3. Fill in `.env.local`:

   ```bash
   DATABASE_URL=postgresql://...
   OPENAI_API_KEY=sk-...
   ```

   `POSTGRES_URL` and `POSTGRES_PRISMA_URL` are also supported for the database
   connection string.

4. Apply the database schema:

   ```bash
   npm run db:push
   ```

   On deployment, migrations are also run from `instrumentation.ts`.

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000).

## How it works

1. Use the **Record** page to capture audio in the browser.
2. The client posts the recording as `audio` form data to `/api/process`.
3. The API route transcribes the file with Whisper.
4. GPT-4o turns the transcript into structured note data validated by Zod.
5. The note is inserted into Neon and the app redirects to the note detail page.

## Scripts

- `npm run dev` - start the local development server.
- `npm run build` - create a production build.
- `npm run start` - start the production server after building.
- `npm run lint` - run ESLint.
- `npm run verify:routes` - verify the main pages and API route presence against
  `BASE_URL` or `http://127.0.0.1:3000`.
- `npm run smoke` - build, start Next.js on a temporary port, and verify routes.
- `npm run db:push` - push the current schema to Neon.
- `npm run db:generate` - generate Drizzle SQL migrations.
- `npm run db:studio` - open Drizzle Studio.

## Deployment

The app is designed for Vercel with Neon Postgres. See [`DEPLOY.md`](DEPLOY.md)
for the full deployment checklist, including database environment variables,
schema migration behavior, and `/api/process` duration limits.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `OPENAI_API_KEY` | Yes | Used for Whisper transcription and GPT-4o structuring. |
| `DATABASE_URL` | Yes* | Preferred Neon Postgres connection string. |
| `POSTGRES_URL` | Yes* | Alternative database connection variable used by Vercel integrations. |
| `POSTGRES_PRISMA_URL` | Yes* | Additional supported database connection variable. |

*Provide at least one database connection variable.
