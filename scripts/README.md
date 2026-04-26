# Scripts

This directory contains small Node.js utilities used to verify the Next.js app
outside the regular development server workflow.

## Requirements

- Node.js 20 or newer.
- Project dependencies installed with `npm install`.
- For production smoke checks, a successful Next.js build must exist.

## `verify-routes.mjs`

Checks that the core pages and API endpoint are reachable at a running app URL.

Run through npm:

```sh
npm run verify:routes
```

Run directly:

```sh
BASE_URL=http://127.0.0.1:3000 node scripts/verify-routes.mjs
```

By default, the script checks `http://127.0.0.1:3000`. Set `BASE_URL` to point
at another local server, preview deployment, or staging URL.

The current route checks are:

- `/` expects `200`.
- `/record` expects `200`.
- `/insights` expects `200`.
- `/api/process` expects `405` for a `GET` request, confirming the POST-only API
  route exists instead of returning `404`.

The script exits with status `0` when every route returns the expected status.
It exits with status `1` and prints each failed check when any route is
unreachable or returns an unexpected status.

## `smoke.mjs`

Starts the production server on a temporary local port, waits for it to respond,
then runs the same route verification used by `verify-routes.mjs`.

Run through npm:

```sh
npm run smoke
```

`npm run smoke` first runs `npm run build`, then executes this script. The script
uses `next start`, so it verifies the production build rather than the development
server.

The default smoke-test port is `3997`. Override it when that port is already in
use:

```sh
SMOKE_PORT=4001 npm run smoke
```

The script exits with status `0` after all checks pass. It exits with status `1`
if the server fails to start, does not respond within the startup timeout, or any
route check fails.
