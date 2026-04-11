import { listNotesForLibrary } from "@/lib/notes/repo";
import { formatRelativeTime } from "@/lib/format";
import Link from "next/link";

export const dynamic = "force-dynamic";

function libraryHref(tag: string | undefined, q: string | undefined) {
  const p = new URLSearchParams();
  if (q?.trim()) p.set("q", q.trim());
  if (tag?.trim()) p.set("tag", tag.trim());
  const s = p.toString();
  return s ? `/?${s}` : "/";
}

type Props = {
  searchParams: Promise<{ q?: string; tag?: string }>;
};

export default async function HomePage({ searchParams }: Props) {
  const { q, tag } = await searchParams;
  const { notes, libraryTags } = await listNotesForLibrary({
    search: q,
    tag,
  });
  const activeTag = tag?.trim();
  const searchQ = q?.trim() ?? "";

  return (
    <main className="mx-auto min-h-0 max-w-3xl overflow-hidden px-4 pb-8 md:px-8">
      <section className="mb-8 mt-6 md:mb-10 md:mt-8">
        <p className="mb-2 text-[10px] uppercase tracking-[0.3em] text-on-surface-muted">
          Ready to capture
        </p>
        <h1 className="max-w-2xl font-sans text-4xl font-bold leading-[1.1] tracking-tight text-on-surface md:text-5xl lg:text-6xl">
          Record once. Get a clear summary and{" "}
          <span className="text-primary">tasks</span>.
        </h1>
      </section>

      {libraryTags.length > 0 && (
        <section
          className="mb-8"
          aria-label="Filter by tag"
        >
          <p className="mb-3 text-[10px] font-medium uppercase tracking-widest text-on-surface-muted">
            Filter by tag
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href={libraryHref(undefined, searchQ || undefined)}
              className={`rounded-full px-3 py-1.5 text-xs uppercase tracking-wide transition-colors ${
                !activeTag
                  ? "bg-primary-container/25 text-primary ring-1 ring-primary/40"
                  : "border border-white/[0.06] bg-surface-card/80 text-on-surface-muted hover:border-primary/20 hover:bg-surface-raised"
              }`}
            >
              All
            </Link>
            {libraryTags.map((t) => {
              const selected =
                activeTag !== undefined &&
                t.toLowerCase() === activeTag.toLowerCase();
              return (
                <Link
                  key={t}
                  href={libraryHref(t, searchQ || undefined)}
                  className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                    selected
                      ? "bg-primary-container/25 text-primary ring-1 ring-primary/40"
                      : "border border-white/[0.06] bg-surface-card/80 text-primary-dim hover:border-primary/20 hover:bg-surface-raised"
                  }`}
                >
                  {t}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <form action="/" method="get" className="mb-8 md:hidden" role="search">
        <label htmlFor="mobile-search" className="sr-only">
          Search notes
        </label>
        {activeTag ? (
          <input type="hidden" name="tag" value={activeTag} />
        ) : null}
        <input
          id="mobile-search"
          name="q"
          type="search"
          placeholder="Search notes…"
          defaultValue={searchQ}
          className="w-full rounded-xl border border-white/[0.06] bg-surface-raised/90 px-4 py-3 text-sm text-on-surface shadow-inner-glow outline-none placeholder:text-on-surface-variant/70 focus:border-primary/30 focus:ring-1 focus:ring-primary/25"
        />
      </form>

      {notes.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.06] bg-surface-card/70 p-10 text-center shadow-card-lift md:p-16">
          <p className="text-on-surface-variant">
            {activeTag || searchQ
              ? "No notes match this filter."
              : "No notes yet. Capture your first thought from the record screen."}
          </p>
          <Link
            href="/record"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-container px-8 py-3 text-sm font-bold uppercase tracking-widest text-on-primary mic-glow transition-transform active:scale-95"
          >
            Start recording
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {notes.map((note) => (
            <Link
              key={note.id}
              href={`/notes/${note.id}`}
              className="group block rounded-2xl border border-white/[0.06] bg-surface-card/70 p-6 shadow-card-lift transition-all duration-300 hover:border-primary/15 hover:bg-surface-raised/80 md:p-8"
            >
              <h2 className="mb-3 text-xl font-medium text-on-surface transition-colors group-hover:text-primary md:text-2xl">
                {note.title}
              </h2>
              {note.themes.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {note.themes.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-surface-container-highest/80 px-2 py-0.5 text-[10px] uppercase tracking-wider text-on-surface-variant"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
              <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-on-surface-variant">
                {note.summary}
              </p>
              <div className="flex items-center gap-3">
                <div className="h-px w-8 bg-outline-variant/40" />
                <span className="text-[10px] uppercase tracking-widest text-on-surface-variant">
                  {formatRelativeTime(note.createdAt)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="pointer-events-none fixed bottom-32 left-1/2 z-30 hidden -translate-x-1/2 flex-col items-center gap-4 md:flex">
        <Link
          href="/record"
          className="pointer-events-auto relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-container text-on-primary mic-glow transition-transform hover:scale-105 active:scale-95"
          aria-label="Start recording"
        >
          <span
            className="material-symbols-outlined text-4xl"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            mic
          </span>
        </Link>
        <p className="text-[10px] uppercase tracking-[0.3em] text-on-surface-muted">
          Tap to capture thought
        </p>
      </div>
    </main>
  );
}
