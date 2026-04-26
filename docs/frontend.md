# Frontend Documentation

MONOLITH is a Next.js App Router frontend for recording voice notes, sending audio for AI processing, and reviewing the resulting notes, themes, transcripts, and action items.

## Stack

- Next.js `16.2.3` with the App Router.
- React `19.2.4`.
- Tailwind CSS `4` through `@import "tailwindcss"` in `app/globals.css`.
- TypeScript with the `@/*` path alias mapped to the repository root.
- Material Symbols loaded globally from Google Fonts for icon glyphs.

## Directory Map

- `app/` contains routes, route-scoped pages, global CSS, and API route handlers.
- `components/` contains reusable client UI used by route pages.
- `lib/notes/repo.ts` exposes note DTOs and persistence helpers consumed by server routes and pages.
- `lib/format.ts` contains display formatting for dates, relative times, and due-date timelines.
- `lib/note-schema.ts` defines the shared structured note and action item types.

## Route Overview

### `app/layout.tsx`

The root layout loads the Inter font, global CSS, page metadata, and wraps all pages with `AppChrome`.

`AppChrome` reads navigation/search state with client navigation hooks, so the layout renders it inside a `Suspense` boundary.

### `app/page.tsx`

The home page is the note library. It is a server component and exports `dynamic = "force-dynamic"` so note data is read on every request.

Responsibilities:

- Reads `q` and `tag` from async `searchParams`.
- Calls `listNotesForLibrary()` to fetch newest notes and available theme tags.
- Renders the marketing header, tag filters, mobile search form, empty state, note cards, and desktop floating record button.
- Preserves the current text search when changing tag filters.

Query parameters:

- `q`: filters notes by title, summary, or transcript.
- `tag`: filters notes by exact theme label, case-insensitively.

### `app/record/page.tsx`

The record route delegates all browser-only microphone behavior to `RecordClient`.

### `app/notes/[id]/page.tsx`

The note detail page is a server component and exports `dynamic = "force-dynamic"`.

Responsibilities:

- Reads `id` from async route `params`.
- Fetches the note with `getNoteById()`.
- Calls `notFound()` when the note does not exist.
- Renders note metadata, summary, themes, editable action items, and an expandable full transcript.

### `app/insights/page.tsx`

The insights page is a server component and exports `dynamic = "force-dynamic"`.

Responsibilities:

- Fetches all notes with `listNotes()`.
- Calculates top themes in memory.
- Counts open action items by treating any status other than `done` as open.
- Shows recent notes with open-task counts.

## Shared Components

### `components/AppChrome.tsx`

`AppChrome` is the persistent application shell.

Responsibilities:

- Provides the fixed top header and bottom navigation.
- Tracks active navigation state with `usePathname()`.
- Reads current `q` and `tag` values with `useSearchParams()`.
- Provides the desktop global search form, preserving an active tag filter through a hidden input.
- Provides separate mobile and desktop bottom navigation layouts.

The global search submits a GET request to `/`, which lets the home page perform filtering on the server.

### `components/RecordClient.tsx`

`RecordClient` owns the browser recording workflow and must remain a client component because it uses browser APIs.

State machine:

- `idle`: ready to request microphone access.
- `recording`: actively collecting audio chunks and updating elapsed time/visualizer bars.
- `processing`: recording has stopped and the audio file is being uploaded.
- `error`: microphone access or server processing failed.

Key behavior:

- Chooses the first supported MIME type from `audio/webm;codecs=opus`, `audio/webm`, and `audio/mp4`.
- Uses `navigator.mediaDevices.getUserMedia({ audio: true })` to obtain a microphone stream.
- Uses `MediaRecorder` to collect audio chunks every 250ms.
- Uses `AudioContext` and `AnalyserNode` to drive the visualizer.
- On stop, creates a `File` named `capture.webm` or `capture.m4a`, posts it as `audio` to `/api/process`, and redirects to `/notes/{id}` when processing succeeds.
- Cleans up animation frames, media tracks, and audio context resources on unmount and after recording stops.

### `components/ActionItemsTable.tsx`

`ActionItemsTable` renders and edits action items for a note.

Responsibilities:

- Mirrors `initialItems` into local state so the UI can update optimistically.
- Persists every row edit with `PATCH /api/notes/{noteId}/action-items`.
- Rolls back to the previous snapshot and shows an error when persistence fails.
- Calls `router.refresh()` after successful saves so server-rendered note data stays current.
- Normalizes status labels to `To Do`, `In Progress`, and `Done`.
- Shows due-date inputs, due timeline labels, owner initials, status selects, and a done switch.

## Frontend Data Flow

### Creating A Note

1. User opens `/record`.
2. `RecordClient` records audio in the browser.
3. The client posts `multipart/form-data` to `POST /api/process` with field name `audio`.
4. The API route transcribes and structures the note, inserts it, and returns `{ id }`.
5. The client navigates to `/notes/{id}`.
6. The note detail page fetches the stored note server-side.

### Browsing Notes

1. User opens `/` or submits a search form.
2. `app/page.tsx` reads `q` and `tag`.
3. `listNotesForLibrary()` fetches all notes newest-first, derives available theme tags, and filters by tag/search.
4. The page renders matching note cards and filter chips.

### Updating Action Items

1. User edits a due date, status, or done switch in `ActionItemsTable`.
2. The component updates local state immediately.
3. The component sends the full normalized `actionItems` array to `PATCH /api/notes/{id}/action-items`.
4. The API validates the payload with `ActionItemSchema` and updates the note row.
5. The client refreshes the route on success or restores the previous state on failure.

## Styling System

Global styling lives in `app/globals.css`.

Conventions:

- Use Tailwind utility classes directly in components.
- Reuse semantic theme tokens such as `bg-background`, `bg-surface-card`, `text-on-surface`, `text-primary`, and `border-outline-variant`.
- Prefer the existing dark, glassy card surfaces and cyan primary accents for new UI.
- Use global helper classes only for reusable effects:
  - `.app-backdrop` for the radial app background.
  - `.material-symbols-outlined` for icon font defaults.
  - `.mic-glow` for prominent microphone buttons.
  - `.shimmer-bg` for processing progress.
  - `.editorial-grid` for 12-column editorial layouts.

Responsive behavior is mostly controlled with Tailwind breakpoints. The app uses mobile-first navigation, then switches to the desktop header/search/nav affordances at `md`.

## Server And Client Component Boundaries

Default to server components for pages that only fetch and render data. Use client components when code needs browser APIs, React state, event handlers, or Next client navigation hooks.

Current client components:

- `AppChrome`: uses `usePathname()` and `useSearchParams()`.
- `RecordClient`: uses microphone, media recorder, audio context, timers, state, and router navigation.
- `ActionItemsTable`: uses local state, fetch mutation calls, and router refresh.

Current server pages:

- `app/page.tsx`
- `app/record/page.tsx`
- `app/notes/[id]/page.tsx`
- `app/insights/page.tsx`

When adding route props in this Next.js version, follow the existing async pattern for `params` and `searchParams`.

## Accessibility Notes

- Search forms use `role="search"` and screen-reader-only labels.
- The processing overlay uses `role="status"` and `aria-live="polite"`.
- The action-item done control uses `role="switch"` and `aria-checked`.
- Icon-only buttons and links should include accessible labels, as the desktop floating record button does.
- Keep visible focus styles when adding interactive elements.

## Adding Or Changing Frontend Code

1. Put route UI in `app/{route}/page.tsx`.
2. Keep browser-only logic in a component under `components/` with `"use client"`.
3. Fetch note data through `lib/notes/repo.ts` from server components or API routes.
4. Use `lib/format.ts` for display date formatting rather than duplicating formatting logic.
5. Preserve query parameters intentionally when linking between filtered library views.
6. Validate API payload shapes with shared schemas from `lib/note-schema.ts`.
7. Run `npm run lint` before shipping frontend changes.

## Useful Scripts

- `npm run dev`: starts the local Next.js dev server.
- `npm run build`: builds the production app.
- `npm run lint`: runs ESLint.
- `npm run verify:routes`: verifies expected app routes.
- `npm run smoke`: builds and runs the production route smoke test.
