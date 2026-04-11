"use client";

import type { ActionItem } from "@/lib/note-schema";
import { formatDueTimeline } from "@/lib/format";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

const STATUS_OPTIONS = ["To Do", "In Progress", "Done"] as const;

function normalizeStatus(s: string): (typeof STATUS_OPTIONS)[number] {
  const t = s.trim().toLowerCase();
  if (t === "done") return "Done";
  if (t.includes("progress")) return "In Progress";
  return "To Do";
}

type Props = {
  noteId: string;
  initialItems: ActionItem[];
};

export function ActionItemsTable({ noteId, initialItems }: Props) {
  const router = useRouter();
  const [items, setItems] = useState<ActionItem[]>(initialItems);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const persist = useCallback(
    async (next: ActionItem[], snapshot: ActionItem[]) => {
      setError(null);
      setSaving(true);
      const actionItems = next.map((a) => ({
        task: a.task ?? "",
        owner: a.owner ?? "Unassigned",
        status: a.status ?? "To Do",
        dueDate: a.dueDate ?? null,
      }));
      try {
        const res = await fetch(`/api/notes/${noteId}/action-items`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ actionItems }),
        });
        if (!res.ok) {
          const j = (await res.json().catch(() => ({}))) as { error?: string };
          setItems(snapshot);
          setError(j.error ?? "Could not save changes");
          return;
        }
        router.refresh();
      } finally {
        setSaving(false);
      }
    },
    [noteId, router],
  );

  const updateRow = (index: number, patch: Partial<ActionItem>) => {
    const snapshot = items;
    const next = items.map((row, i) =>
      i === index ? { ...row, ...patch } : row,
    );
    setItems(next);
    void persist(next, snapshot);
  };

  const toggleDone = (index: number) => {
    const row = items[index];
    if (!row) return;
    const isDone = row.status.trim().toLowerCase() === "done";
    updateRow(index, { status: isDone ? "To Do" : "Done" });
  };

  if (items.length === 0) {
    return (
      <p className="text-sm text-on-surface-muted">
        No action items for this note.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {error && (
        <p className="text-sm text-error" role="alert">
          {error}
        </p>
      )}
      <div className="overflow-x-auto rounded-2xl border border-white/[0.06] bg-surface-card/80 p-1 shadow-inner-glow backdrop-blur-sm">
        <table className="w-full min-w-[640px] border-separate border-spacing-0 text-left text-sm">
          <thead>
            <tr className="text-[10px] uppercase tracking-widest text-on-surface-muted">
              <th className="border-b border-white/[0.06] px-4 py-3 font-medium">
                Task
              </th>
              <th className="border-b border-white/[0.06] px-3 py-3 font-medium">
                Timeline
              </th>
              <th className="border-b border-white/[0.06] px-3 py-3 text-center font-medium">
                Owner
              </th>
              <th className="border-b border-white/[0.06] px-3 py-3 font-medium">
                Status
              </th>
              <th className="border-b border-white/[0.06] px-4 py-3 text-right font-medium">
                Done
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((row, i) => {
              const { label, tone } = formatDueTimeline(row.dueDate);
              const toneClass =
                tone === "overdue"
                  ? "text-amber-300"
                  : tone === "soon"
                    ? "text-primary"
                    : tone === "ok"
                      ? "text-on-surface-muted"
                      : "text-on-surface-faint";
              const isDone = row.status.trim().toLowerCase() === "done";
              return (
                <tr
                  key={i}
                  className="group border-b border-white/[0.04] last:border-0"
                >
                  <td
                    className={`px-4 py-3 align-top ${isDone ? "opacity-60 line-through decoration-on-surface-muted/50" : ""}`}
                  >
                    {row.task}
                  </td>
                  <td className="px-3 py-3 align-top">
                    <input
                      type="date"
                      value={row.dueDate ?? ""}
                      onChange={(e) => {
                        const v = e.target.value || null;
                        updateRow(i, { dueDate: v });
                      }}
                      className="mb-1 w-full min-w-[9rem] rounded-lg border border-white/[0.08] bg-surface-raised/90 px-2 py-1.5 text-xs text-on-surface outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/30"
                      disabled={saving}
                    />
                    <p className={`text-[11px] leading-tight ${toneClass}`}>
                      {label}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-center align-middle">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-[10px] font-bold text-primary">
                      {(row.owner || "?").slice(0, 2).toUpperCase()}
                    </span>
                  </td>
                  <td className="px-3 py-3 align-middle">
                    <select
                      value={normalizeStatus(row.status)}
                      onChange={(e) =>
                        updateRow(i, { status: e.target.value })
                      }
                      disabled={saving}
                      className="w-full min-w-[7rem] cursor-pointer rounded-lg border border-white/[0.08] bg-surface-raised/90 px-2 py-2 text-xs text-on-surface outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/30"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right align-middle">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isDone}
                      aria-label={isDone ? "Mark not done" : "Mark done"}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleDone(i);
                      }}
                      disabled={saving}
                      className={`relative z-10 inline-flex h-7 w-12 shrink-0 cursor-pointer touch-manipulation items-center rounded-full transition-colors focus-visible:outline focus-visible:ring-2 focus-visible:ring-primary/50 ${
                        isDone ? "bg-primary/35" : "bg-white/10"
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`pointer-events-none inline-block h-5 w-5 rounded-full shadow transition-transform ${
                          isDone
                            ? "translate-x-6 bg-primary-container"
                            : "translate-x-1 bg-white"
                        }`}
                      />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {saving && (
        <p className="text-[10px] uppercase tracking-widest text-on-surface-muted">
          Saving…
        </p>
      )}
    </div>
  );
}
