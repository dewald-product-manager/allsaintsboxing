"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useRef, useState } from "react";

export type Hit = { name: string; href: string; sub: string; words: string };

/**
 * The bar at the top of the store, as on the big shops: search first (suggestions as you type, Enter shows every
 * result), then the themes, then the full filters. It floats and leaves with the header on the way down.
 */
export function StoreBar({ hits, themes, active, pinned = true }: { hits: Hit[]; themes: { slug: string; name: string; n: number }[]; active?: string; /** Stays in reach while scrolling. Off where a page's own filter bar does that instead. */ pinned?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(-1);
  const list = useId();
  const input = useRef<HTMLInputElement>(null);

  const found = useMemo(() => {
    const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return hits.filter((h) => words.every((w) => h.words.includes(w))).slice(0, 7);
  }, [q, hits]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (at >= 0 && found[at]) return go(found[at].href);
    go(`/store/all/${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAt((i) => Math.min(i + 1, found.length - 1));
      setOpen(true);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAt((i) => Math.max(i - 1, -1));
    } else if (e.key === "Escape") {
      setOpen(false);
      setAt(-1);
    }
  };

  return (
    <div className={`shell pointer-events-none z-30 py-3 lg:py-4 ${pinned ? "store-chips sticky top-[5.25rem]" : "relative"}`}>
      <div className="pointer-events-auto grid gap-2 rounded-[1.6rem] border border-bone/10 bg-coal/[0.97] p-1.5 shadow-[0_18px_50px_-18px_rgb(0_0_0/0.85)] lg:flex lg:items-center lg:rounded-full">
        <form role="search" onSubmit={submit} className="relative lg:w-[22rem] lg:shrink-0">
          <label htmlFor={`${list}-q`} className="sr-only">Search the store</label>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" aria-hidden />
          <input
            ref={input}
            id={`${list}-q`}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            placeholder="Search gloves, tees, protein…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
              setAt(-1);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            onKeyDown={onKey}
            role="combobox"
            aria-expanded={open && found.length > 0}
            aria-controls={list}
            aria-activedescendant={at >= 0 ? `${list}-${at}` : undefined}
            className="h-11 w-full rounded-full bg-ink/60 pl-11 pr-10 text-base text-bone placeholder:text-mute focus:outline-none focus-visible:ring-1 focus-visible:ring-gold/60 [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button type="button" onClick={() => (setQ(""), input.current?.focus())} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-mute hover:text-bone" aria-label="Clear the search">
              <X className="h-4 w-4" aria-hidden />
            </button>
          )}
          {open && found.length > 0 && (
            <ul id={list} role="listbox" aria-label="Suggestions" className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-10 grid overflow-hidden rounded-2xl border border-line bg-coal py-1.5 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.9)]">
              {found.map((h, i) => (
                <li key={h.href} id={`${list}-${i}`} role="option" aria-selected={i === at}>
                  <Link href={h.href} onClick={() => setOpen(false)} className={`flex items-baseline justify-between gap-4 px-4 py-2.5 ${i === at ? "bg-bone/[0.07]" : "hover:bg-bone/[0.05]"}`}>
                    <span className="truncate font-semibold">{h.name}</span>
                    <span className="small shrink-0 text-mute">{h.sub}</span>
                  </Link>
                </li>
              ))}
              <li role="option" aria-selected={false}>
                <Link href={`/store/all/?q=${encodeURIComponent(q.trim())}`} onClick={() => setOpen(false)} className="block border-t border-line px-4 py-2.5 text-[0.9rem] text-gold hover:bg-bone/[0.05]">
                  Every result for “{q.trim()}”
                </Link>
              </li>
            </ul>
          )}
        </form>
        <nav aria-label="Store themes" className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-1">
          {[{ slug: "", name: "All", n: 0 }, ...themes].map((t) => {
            const current = (active ?? "") === t.slug;
            return (
              <Link
                key={t.slug || "all"}
                href={t.slug ? `/store/${t.slug}/` : "/store/"}
                aria-current={current ? "page" : undefined}
                className={`flex shrink-0 items-baseline gap-1.5 rounded-full px-4 py-2.5 text-[0.95rem] transition-colors duration-300 ${current ? "bg-gold text-ink" : "text-bone/80 hover:bg-bone/[0.07] hover:text-bone"}`}
              >
                {t.name}
                {t.n > 0 && <span className={`tnum text-[0.75rem] ${current ? "text-ink/60" : "text-mute"}`}>{t.n}</span>}
              </Link>
            );
          })}
          <Link href="/store/all/" className="ml-auto flex shrink-0 items-center gap-2 rounded-full border border-bone/15 px-4 py-2.5 text-[0.95rem] text-bone/85 transition-colors hover:border-bone/40 hover:text-bone">
            <SlidersHorizontal className="h-4 w-4" aria-hidden />
            Filter
          </Link>
        </nav>
      </div>
    </div>
  );
}
