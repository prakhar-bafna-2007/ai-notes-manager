import { listNotes } from "@/lib/notes/repo";
import { formatRelativeTime } from "@/lib/format";
import Link from "next/link";

export const dynamic = "force-dynamic";

function countOpenTasks(note: { actionItems: { status: string }[] }) {
  return note.actionItems.filter(
    (a) => a.status.trim().toLowerCase() !== "done",
  ).length;
}

export default async function InsightsPage() {
  const notes = await listNotes();
  const themeCounts = new Map<string, number>();
  for (const note of notes) {
    for (const t of note.themes) {
      const key = t.trim().toLowerCase();
      if (!key) continue;
      themeCounts.set(key, (themeCounts.get(key) ?? 0) + 1);
    }
  }
  const topThemes = [...themeCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);

  const notesWithOpenTasks = notes.filter((n) => countOpenTasks(n) > 0).length;
  const openTaskTotal = notes.reduce((sum, n) => sum + countOpenTasks(n), 0);

  const recent = notes.slice(0, 8);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 md:px-8 md:py-12">
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-on-surface md:text-4xl">
        Insights
      </h1>
      <p className="mb-10 text-on-surface-variant">
        A quick read on themes and recent captures across your library.
      </p>

      <section className="mb-10 rounded-xl bg-surface-container-low p-6">
        <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-on-surface-variant">
          At a glance
        </h2>
        <ul className="space-y-2 text-sm text-on-surface">
          <li>
            <span className="text-on-surface-variant">Total notes:</span>{" "}
            <span className="font-medium text-primary-dim">{notes.length}</span>
          </li>
          <li>
            <span className="text-on-surface-variant">Open tasks:</span>{" "}
            <span className="font-medium text-primary-dim">{openTaskTotal}</span>
            {notes.length > 0 && (
              <span className="text-on-surface-variant">
                {" "}
                across {notesWithOpenTasks} note
                {notesWithOpenTasks !== 1 ? "s" : ""}
              </span>
            )}
          </li>
        </ul>
      </section>

      {topThemes.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-on-surface-variant">
            Top themes
          </h2>
          <div className="flex flex-wrap gap-2">
            {topThemes.map(([tag, count]) => (
              <Link
                key={tag}
                href={`/?q=${encodeURIComponent(tag)}`}
                className="rounded-full border border-outline-variant/10 bg-surface-container-highest px-3 py-1.5 text-xs text-primary-dim transition-colors hover:border-primary/30 hover:text-primary"
              >
                {tag}{" "}
                <span className="text-on-surface-variant">({count})</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mb-10">
        <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-on-surface-variant">
          Recent activity
        </h2>
        {recent.length === 0 ? (
          <p className="text-sm text-on-surface-variant">
            No notes yet. Capture something from{" "}
            <Link href="/record" className="text-primary-dim hover:text-primary">
              Record
            </Link>
            .
          </p>
        ) : (
          <ul className="space-y-3">
            {recent.map((n) => {
              const open = countOpenTasks(n);
              return (
                <li key={n.id}>
                  <Link
                    href={`/notes/${n.id}`}
                    className="block rounded-xl bg-surface-container-low px-4 py-3 transition-colors hover:bg-surface-container-highest"
                  >
                    <span className="font-medium text-on-surface">{n.title}</span>
                    <span className="mt-1 block text-[10px] uppercase tracking-widest text-on-surface-variant">
                      {formatRelativeTime(n.createdAt)}
                      {open > 0 && (
                        <>
                          {" "}
                          · {open} open task{open !== 1 ? "s" : ""}
                        </>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Link
        href="/"
        className="inline-block text-sm uppercase tracking-widest text-primary-dim hover:text-primary"
      >
        {"Back to notes & tasks"}
      </Link>
    </main>
  );
}
