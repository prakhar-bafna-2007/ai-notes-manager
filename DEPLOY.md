# Deploy to Vercel

## 1. Database (Neon Postgres)

This app uses **Neon** over **HTTP** (`@neondatabase/serverless` + Drizzle). When you add **Neon** from the Vercel marketplace / Storage tab, Vercel injects connection variables into your project.

Use one of these (whichever Vercel shows for your integration):

- `DATABASE_URL` — preferred  
- `POSTGRES_URL`  
- `POSTGRES_PRISMA_URL` — also supported  

Copy the **pooled** connection string Vercel recommends for serverless (often includes `-pooler` in the host). No separate auth token variable is required; the URL contains credentials.

For **local dev**, paste the same URL into `.env.local` as `DATABASE_URL` (or `POSTGRES_URL`).

## 2. Vercel project

1. Push the repo to GitHub (or GitLab / Bitbucket).
2. **New Project** → import the repo.
3. Set **Root Directory** to `web`.
4. **Node.js** 20+ (see `engines` in `package.json`).
5. Link **Neon** (or ensure the env vars above exist under **Settings → Environment Variables**).
6. Set **`OPENAI_API_KEY`** for Production (and Preview if you use previews).

## 3. Schema / migrations

On first server start, [`instrumentation.ts`](instrumentation.ts) runs Drizzle migrations from [`drizzle/`](drizzle/) against Neon.

To apply schema from your machine instead:

```bash
cd web
# Ensure DATABASE_URL or POSTGRES_URL is in .env.local
npx drizzle-kit push
```

## 4. `/api/process` duration

Recording + Whisper + structuring can exceed short limits. This route uses **`maxDuration` 120s** and [`vercel.json`](vercel.json). **Vercel Hobby** has low caps; **Pro+** is usually needed for long audio.

## 5. After deploy (optional)

```bash
BASE_URL=https://your-app.vercel.app node scripts/verify-routes.mjs
```
