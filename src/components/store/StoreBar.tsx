"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { lookParams } from "@/data/apparel";
import { matchesSearch, normaliseSearch, searchedLook } from "@/lib/store-search";
import { useEffect, useId, useMemo, useRef, useState } from "react";

export type Hit = { name: string; href: string; design: boolean; sub: string; words: string };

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

  const query = q.trim();
  const allHref = `/store/all/${query ? `?q=${encodeURIComponent(query)}` : ""}`;
  const found = useMemo(() => {
    if (!query) return [];
    const look = lookParams(searchedLook(query));
    const exact = normaliseSearch(query);
    const rank = (h: Hit) => normaliseSearch(h.name).startsWith(exact) ? 0 : 1;
    return hits.filter((h) => matchesSearch(h.words, query))
      .sort((a, b) => rank(a) - rank(b))
      .map((h) => h.design ? { ...h, href: h.href + look } : h);
  }, [query, hits]);
  const choices = found.slice(0, 5);
  const expanded = open && query.length > 0 && found.length > 0;

  const dismiss = () => { setOpen(false); setAt(-1); };
  useEffect(() => {
    if (!expanded || at < 0) return;
    document.getElementById(`${list}-${at}`)?.scrollIntoView({ block: "nearest" });
  }, [expanded, at, list]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = expanded && at >= 0 ? choices[at]?.href : undefined;
    dismiss();
    router.push(target ?? allHref);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape" && open) {
      e.preventDefault();
      dismiss();
    } else if (choices.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      setOpen(true);
      const end = choices.length;
      setAt((i) => e.key === "ArrowDown" ? (i >= end ? 0 : i + 1) : (i <= 0 ? end : i - 1));
    }
  };

  return (
    <div className={`shell pointer-events-none z-30 py-3 lg:py-4 ${pinned ? "store-chips sticky top-[5.25rem]" : "relative"}`}>
      <div className="pointer-events-auto grid grid-cols-1 gap-2 rounded-[1.6rem] border border-bone/10 bg-coal/[0.97] p-1.5 shadow-[0_18px_50px_-18px_rgb(0_0_0/0.85)] lg:flex lg:items-center lg:rounded-full">
        <form role="search" onSubmit={submit} className="relative lg:w-[22rem] lg:shrink-0"
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) dismiss(); }}>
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
            onKeyDown={onKey}
            role="combobox"
            aria-expanded={expanded}
            aria-autocomplete="list"
            aria-controls={expanded ? list : undefined}
            aria-activedescendant={expanded && at >= 0 ? `${list}-${at}` : undefined}
            className="h-11 w-full rounded-full bg-ink/60 pl-11 pr-10 text-base text-bone placeholder:text-mute focus:outline-none focus-visible:ring-1 focus-visible:ring-gold/60 [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button type="button" onClick={() => { setQ(""); setAt(-1); input.current?.focus(); }} className="absolute right-0 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-mute hover:text-bone" aria-label="Clear the search">
              <X className="h-4 w-4" aria-hidden />
            </button>
          )}
          <span role="status" className="sr-only">
            {open && query && found.length > 0 ? `${found.length} matches. Use the arrow keys to choose a product.` : ""}
          </span>
          {open && query && !found.length && (
            <p className="search-options px-5 py-4 text-sm text-bone/85" role="status">
              No matches. Try “gloves”, “wraps” or “hoodies”.
            </p>
          )}
          {expanded && (
            <ul id={list} role="listbox" aria-label="Suggestions" data-lenis-prevent className="search-options py-1.5">
              {choices.map((h, i) => (
                <li role="presentation" key={h.href}>
                  <Link id={`${list}-${i}`} role="option" tabIndex={-1} aria-selected={i === at}
                    href={h.href} onClick={dismiss} onMouseDown={(e) => e.preventDefault()}
                    className="flex min-h-11 items-center justify-between gap-3 px-4 py-2">
                    <span className="truncate font-semibold">{h.name}</span>
                    <span className="shrink-0 text-xs text-mute">{h.sub}</span>
                  </Link>
                </li>
              ))}
              <li role="presentation">
                <Link id={`${list}-${choices.length}`} role="option" tabIndex={-1} aria-selected={at === choices.length}
                  href={allHref} onClick={dismiss} onMouseDown={(e) => e.preventDefault()}
                  className="block truncate border-t border-line px-4 py-3 text-sm text-gold-hi">
                  View {found.length === 1 ? "1 result" : `all ${found.length} results`} for “{query}”
                </Link>
              </li>
            </ul>
          )}
        </form>
        <nav aria-label="Store categories" className="flex min-w-0 items-center gap-1 lg:flex-1">
          <div className="no-scrollbar flex min-w-0 flex-1 gap-1 overflow-x-auto">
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
          </div>
          <Link href="/store/all/" className="ml-auto flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-bone/15 px-3 py-2.5 hover:border-gold/60 sm:px-4 text-[0.95rem] text-bone/85 transition-colors hover:border-bone/40 hover:text-bone">
            <SlidersHorizontal className="h-4 w-4" aria-hidden />
            Filter
          </Link>
        </nav>
      </div>
    </div>
  );
}
