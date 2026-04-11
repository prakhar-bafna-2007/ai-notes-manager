import { ActionItemsTable } from "@/components/ActionItemsTable";
import { getNoteById } from "@/lib/notes/repo";
import { formatRecordedAt } from "@/lib/format";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function NotePage({ params }: Props) {
  const { id } = await params;
  const note = await getNoteById(id);
  if (!note) notFound();

  return (
    <main className="mx-auto max-w-4xl pb-32 pl-6 pr-6 pt-6 md:pb-28 md:px-10 md:pt-10">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-on-surface-muted transition-colors hover:text-primary-dim"
      >
        <span className="material-symbols-outlined text-lg">arrow_back</span>
        {"Notes & tasks"}
      </Link>

      <header className="mb-10 rounded-2xl border border-white/[0.07] bg-surface-card/70 p-8 shadow-card-lift backdrop-blur-sm md:p-10">
        <p className="mb-2 text-[10px] font-medium uppercase tracking-widest text-on-surface-muted">
          Recorded {formatRecordedAt(note.createdAt)}
        </p>
        <h1 className="mb-5 font-sans text-3xl font-bold leading-tight tracking-tight text-on-surface md:text-4xl">
          {note.title}
        </h1>
        <p className="text-base font-light leading-relaxed text-on-surface-muted md:text-lg">
          {note.summary}
        </p>
        {note.themes.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {note.themes.map((t) => (
              <span
                key={t}
                className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs text-primary-dim"
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </header>

      <section className="mb-10">
        <h2 className="mb-5 text-xs font-bold uppercase tracking-widest text-on-surface-muted">
          Action items
        </h2>
        <ActionItemsTable noteId={note.id} initialItems={note.actionItems} />
      </section>

      <details className="group overflow-hidden rounded-2xl border border-white/[0.06] bg-surface-card/60 backdrop-blur-sm">
        <summary className="flex cursor-pointer list-none items-center justify-between p-5 transition-colors hover:bg-surface-raised/50 [&::-webkit-details-marker]:hidden">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-on-surface-muted">
              subject
            </span>
            <span className="text-xs font-bold uppercase tracking-widest text-on-surface-muted">
              Full transcript
            </span>
          </div>
          <span className="material-symbols-outlined text-on-surface-muted transition-transform group-open:rotate-180">
            expand_more
          </span>
        </summary>
        <div className="border-t border-white/[0.06] px-5 pb-5 pt-4">
          <p className="whitespace-pre-wrap text-sm font-light leading-relaxed text-on-surface-variant">
            {note.transcript}
          </p>
        </div>
      </details>
    </main>
  );
}
