export function formatRelativeTime(d: Date): string {
  const now = Date.now();
  const diff = now - d.getTime();
  const sec = Math.floor(diff / 1000);
  const min = Math.floor(sec / 60);
  const hr = Math.floor(min / 60);
  const day = Math.floor(hr / 24);
  if (sec < 60) return "Just now";
  if (min < 60) return `${min}m ago`;
  if (hr < 24) return `${hr}h ago`;
  if (day < 7) return `${day}d ago`;
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: d.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
  });
}

export function formatRecordedAt(d: Date): string {
  return d.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** `iso` is YYYY-MM-DD (local calendar day). */
export function formatDueTimeline(iso: string | null): {
  label: string;
  tone: "muted" | "ok" | "soon" | "overdue";
} {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    return { label: "No due date", tone: "muted" };
  }
  const [y, m, d] = iso.split("-").map(Number);
  const due = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDay = new Date(due);
  dueDay.setHours(0, 0, 0, 0);
  const diffDays = Math.round(
    (dueDay.getTime() - today.getTime()) / (24 * 60 * 60 * 1000),
  );
  if (diffDays < 0) {
    const n = Math.abs(diffDays);
    return {
      label: n === 1 ? "1 day overdue" : `${n} days overdue`,
      tone: "overdue",
    };
  }
  if (diffDays === 0) return { label: "Due today", tone: "soon" };
  if (diffDays === 1) return { label: "Due tomorrow", tone: "soon" };
  if (diffDays <= 7) return { label: `Due in ${diffDays} days`, tone: "ok" };
  return {
    label: due.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: due.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
    }),
    tone: "ok",
  };
}
