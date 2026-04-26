# Frontend Guide

This app is a Next.js App Router frontend for capturing voice notes, sending
them to the AI processing API, and browsing structured notes and action items.
The UI lives primarily in `app/` and `components/`, with typed data returned
from `lib/notes/repo.ts`.

## Stack

- Next.js `16` App Router with React `19`.
- TypeScript with the `@/*` path alias mapped to the repository root.
- Tailwind CSS `4`, configured through `app/globals.css`.
- Server Components for data-backed routes and Client Components only where
  browser APIs or interactivity are needed.

## App Shell

`app/layout.tsx` defines the root document, loads the Inter font, imports
global styles, and wraps every route in `AppChrome`.

`components/AppChrome.tsx` is the shared navigation shell. It is a Client
Component because it reads `usePathname()` and `useSearchParams()` to highlight
active navigation and preserve the current `q` and `tag` query parameters in the
global search form.

The shell provides:

- Fixed top header with brand and desktop search.
- Bottom navigation for mobile.
- Desktop bottom navigation.
- Page content spacing that accounts for fixed navigation.

## Routes

### `/`

Implemented in `app/page.tsx`.

The home page lists notes from `listNotesForLibrary()`. It accepts `q` and `tag`
query parameters, renders available theme tags, and displays the note library.
Because note data changes frequently, the route exports
`dynamic = "force-dynamic"`.

Key behaviors:

- Tag links preserve the current search term.
- Desktop search is handled by `AppChrome`; mobile search is rendered inline on
  the page.
- Empty state links users to `/record`.
- Note cards link to `/notes/[id]`.

### `/record`

Implemented in `app/record/page.tsx` and `components/RecordClient.tsx`.

The page itself is a thin Server Component that renders `RecordClient`.
`RecordClient` is a Client Component because it uses browser-only APIs:

- `navigator.mediaDevices.getUserMedia()` for microphone access.
- `MediaRecorder` for collecting audio chunks.
- `AudioContext` and `AnalyserNode` for the live level visualization.
- `fetch()` with `FormData` to submit the recorded file to `/api/process`.
- `useRouter()` to navigate to the generated note detail page.

Recording phases are represented by the local `Phase` state:

- `idle`: ready to record.
- `recording`: microphone stream and recorder are active.
- `processing`: recording stopped and the audio upload is in flight.
- `error`: microphone or processing failure.

When recording stops, the component creates an audio `File`, posts it as the
`audio` form field, expects a JSON response with an `id`, and routes to
`/notes/{id}`.

### `/notes/[id]`

Implemented in `app/notes/[id]/page.tsx`.

The note detail page fetches a single note with `getNoteById()`. Missing notes
call `notFound()`. Like the library page, it exports
`dynamic = "force-dynamic"` so the latest action-item changes are shown.

The page renders:

- A back link to the library.
- Title, summary, recording timestamp, and theme chips.
- `ActionItemsTable` for editable tasks.
- A collapsible transcript section.

### `/insights`

Implemented in `app/insights/page.tsx`.

The insights page reads all notes with `listNotes()`, derives aggregate data in
the route component, and displays:

- Total notes.
- Open task count.
- Most common themes.
- Recent activity.

It also exports `dynamic = "force-dynamic"` because it depends on live database
state.

## Shared Components

### `ActionItemsTable`

`components/ActionItemsTable.tsx` renders editable note action items. It is a
Client Component because users can update due dates, statuses, and completion
state in place.

Updates are optimistic:

1. The component snapshots the current rows.
2. It applies the local row change immediately.
3. It sends a `PATCH` request to `/api/notes/[id]/action-items`.
4. On failure, it restores the snapshot and shows an error.
5. On success, it calls `router.refresh()` so Server Components re-read the
   latest note data.

Status values are normalized to the local UI options:

- `To Do`
- `In Progress`
- `Done`

### `RecordClient`

`components/RecordClient.tsx` owns the entire capture experience. Keep
microphone stream cleanup centralized in `cleanupStream()` when changing this
component, because active tracks, animation frames, intervals, and audio
contexts all need to be released when recording stops or the component unmounts.

## Data And API Touchpoints

Frontend routes and components do not query the database directly. Server
Components call helpers in `lib/notes/repo.ts`, which return `NoteDTO` objects.
Interactive Client Components call API routes:

- `POST /api/process`: accepts a multipart `audio` file, transcribes and
  structures it, inserts the note, and returns `{ id }`.
- `PATCH /api/notes/[id]/action-items`: validates action items with Zod,
  persists the updated JSON payload, and returns `{ ok: true }`.

Shared frontend types for note payloads come from `lib/note-schema.ts`.
Formatting helpers such as `formatRelativeTime()`, `formatRecordedAt()`, and
`formatDueTimeline()` live in `lib/format.ts`.

## Styling

Global design tokens are declared in `app/globals.css` using Tailwind `@theme`.
Use the existing token names instead of hard-coded colors when possible:

- Surfaces: `bg-background`, `bg-surface-card`, `bg-surface-raised`,
  `bg-surface-container-low`, `bg-surface-container-highest`.
- Text: `text-on-surface`, `text-on-surface-variant`,
  `text-on-surface-muted`, `text-on-surface-faint`.
- Accent: `text-primary`, `bg-primary`, `bg-primary-container`,
  `text-primary-dim`.
- Shadows and effects: `shadow-card-lift`, `shadow-inner-glow`,
  `mic-glow`, `shimmer-bg`.

The app uses a dark color scheme, fixed navigation, rounded cards, and compact
uppercase labels. New UI should follow the same visual language unless a feature
requires a distinct treatment.

## Client And Server Boundaries

Prefer Server Components for pages that only fetch and render data. Add
`"use client"` only when a component needs:

- Browser APIs.
- React state or effects.
- Event handlers.
- Next client navigation hooks.

Keep data loading in route components or server-side helpers. Pass serializable
data into Client Components, and perform mutations through API routes followed
by `router.refresh()` when the server-rendered view should update.

## Adding Frontend Features

When adding UI, follow this checklist:

1. Put route-level UI in `app/<route>/page.tsx`.
2. Extract shared or interactive UI into `components/`.
3. Reuse `NoteDTO`, `ActionItem`, and `StructuredNote` types where applicable.
4. Use existing formatting helpers before introducing new date or status logic.
5. Use global theme tokens from `app/globals.css`.
6. Preserve query parameters when adding links or forms that refine the library.
7. For client-side mutations, handle loading and failure states and refresh
   server-rendered data after successful writes.

