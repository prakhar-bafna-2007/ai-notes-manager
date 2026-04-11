"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const tag = searchParams.get("tag") ?? "";

  const navHome = pathname === "/";
  const navRecord = pathname.startsWith("/record");
  const navInsights = pathname.startsWith("/insights");

  return (
    <div className="app-backdrop flex min-h-dvh flex-col text-on-surface">
      <header className="fixed top-0 z-50 flex w-full items-center justify-between gap-4 border-b border-white/[0.05] bg-surface-card/75 px-4 py-4 backdrop-blur-xl md:px-8">
        <div className="flex min-w-0 items-center gap-3 md:gap-4">
          <span
            className="material-symbols-outlined shrink-0 cursor-pointer text-primary opacity-80"
            aria-hidden
          >
            menu
          </span>
          <Link
            href="/"
            className="font-light tracking-[0.2em] text-lg text-primary uppercase"
          >
            MONOLITH
          </Link>
        </div>

        <form
          action="/"
          method="get"
          className="mx-auto hidden max-w-md flex-1 md:flex"
          role="search"
        >
          <label htmlFor="global-search" className="sr-only">
            Search notes
          </label>
          {tag ? <input type="hidden" name="tag" value={tag} /> : null}
          <div className="relative w-full">
            <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl">
              search
            </span>
            <input
              id="global-search"
              key={`${q}-${tag}`}
              name="q"
              type="search"
              placeholder="Search notes…"
              defaultValue={q}
              className="w-full rounded-xl border border-white/[0.06] bg-surface-raised/90 py-2.5 pl-11 pr-4 text-sm text-on-surface shadow-inner-glow outline-none transition-[border,box-shadow] placeholder:text-on-surface-variant/70 focus:border-primary/30 focus:ring-1 focus:ring-primary/25"
            />
          </div>
        </form>

        <div
          className="hidden h-9 w-9 shrink-0 rounded-full border border-outline-variant/20 md:block"
          aria-hidden
        />
      </header>

      <div className="flex flex-1 flex-col pt-[4.5rem] pb-28 md:pb-28">
        {children}
      </div>

      <nav
        className="fixed bottom-0 left-0 z-50 flex w-full items-center justify-around rounded-t-[2rem] border-t border-white/[0.06] bg-surface-card/90 px-6 pb-8 pt-4 shadow-nav-up backdrop-blur-xl md:hidden"
        aria-label="Primary"
      >
        <Link
          href="/"
          className={`flex flex-col items-center justify-center rounded-full p-4 transition-all duration-300 ${
            navHome
              ? "scale-110 bg-surface-container-highest text-primary shadow-[var(--shadow-primary-soft)]"
              : "text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface"
          }`}
        >
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: navHome ? "'FILL' 1" : undefined }}
          >
            home_max
          </span>
          <span className="mt-1 text-[10px] uppercase tracking-widest">
            Notes
          </span>
        </Link>
        <Link
          href="/record"
          className={`flex flex-col items-center justify-center rounded-full p-4 transition-all duration-300 ${
            navRecord
              ? "scale-110 bg-surface-container-highest text-primary shadow-[var(--shadow-primary-soft)]"
              : "text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface"
          }`}
        >
          <span
            className="material-symbols-outlined text-2xl"
            style={{ fontVariationSettings: navRecord ? "'FILL' 1" : undefined }}
          >
            mic
          </span>
          <span className="mt-1 text-[10px] uppercase tracking-widest">
            Record
          </span>
        </Link>
        <Link
          href="/insights"
          className={`flex flex-col items-center justify-center rounded-full p-4 transition-all duration-300 ${
            navInsights
              ? "scale-110 bg-surface-container-highest text-primary shadow-[var(--shadow-primary-soft)]"
              : "text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface"
          }`}
        >
          <span className="material-symbols-outlined">auto_awesome</span>
          <span className="mt-1 text-[10px] uppercase tracking-widest">
            Insights
          </span>
        </Link>
      </nav>

      <nav
        className="fixed bottom-0 left-0 z-50 hidden w-full border-t border-white/[0.06] bg-surface-card/90 px-12 py-4 backdrop-blur-xl md:flex md:justify-center md:gap-10"
        aria-label="Desktop"
      >
        <Link
          href="/"
          className={`text-xs uppercase tracking-[0.2em] transition-colors ${
            navHome ? "text-primary" : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          {"Notes & tasks"}
        </Link>
        <Link
          href="/record"
          className={`text-xs uppercase tracking-[0.2em] transition-colors ${
            navRecord ? "text-primary" : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          Capture
        </Link>
        <Link
          href="/insights"
          className={`text-xs uppercase tracking-[0.2em] transition-colors ${
            navInsights ? "text-primary" : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          Insights
        </Link>
      </nav>
    </div>
  );
}
