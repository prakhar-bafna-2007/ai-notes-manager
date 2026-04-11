# Deploy to Vercel

## 1. Database (Turso / libSQL)

This app uses **libSQL** (Turso) in production. Local dev falls back to `file:data/notes.db` when `TURSO_DATABASE_URL` is unset.

1. Create a free database at [Turso](https://turso.tech/).
2. Create an auth token with read/write access.
3. Copy the **database URL** (starts with `libsql://`) and **token**.

## 2. Vercel project

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. In Vercel: **Add New Project** → import the repo.
3. Set **Root Directory** to `web` (the Next.js app lives inside `web/`, not the repo root).
4. **Node.js**: use **20.x** (see `engines` in `package.json`).

## 3. Environment variables

In Vercel → Project → **Settings** → **Environment Variables**, add:

| Name | Environment | Notes |
|------|-------------|--------|
| `TURSO_DATABASE_URL` | Production, Preview | `libsql://...` from Turso |
| `TURSO_AUTH_TOKEN` | Production, Preview | Turso API token |
| `OPENAI_API_KEY` | Production, Preview | Required for `/api/process` |

Optional alias: you may use `DATABASE_URL` / `DATABASE_AUTH_TOKEN` instead of the `TURSO_*` names (see [`lib/db/index.ts`](lib/db/index.ts)).

## 4. Deploy

Use the default **Build Command** `npm run build` and **Output** for Next.js.

On first server start, [`instrumentation.ts`](instrumentation.ts) runs Drizzle migrations from the [`drizzle/`](drizzle/) folder so the `notes` table exists on Turso.

## 5. `/api/process` duration

Recording + Whisper + structuring can take a long time. This route uses **`maxDuration` 120s** in code and [`vercel.json`](vercel.json).

- **Vercel Hobby** serverless limits are much lower; long requests may time out. Use a **Pro** (or higher) plan if you need multi-minute processing, or shorten the pipeline later.

## 6. After deploy

Smoke-check routes (optional):

```bash
BASE_URL=https://your-app.vercel.app node scripts/verify-routes.mjs
```
