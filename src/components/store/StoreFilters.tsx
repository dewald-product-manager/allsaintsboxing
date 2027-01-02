"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { matchesSearch, searchedLook } from "@/lib/store-search";
import { garmentList, garments, type FitId, type GarmentId } from "@/data/apparel";
import { priceBands, sorts, type Facet, type StoreItem } from "@/data/store";
import { ApparelMock } from "../ApparelMock";
import { ProductThumb } from "../ProductImage";
import { ItemCard } from "./ItemCard";

type Options = Record<Facet, { id: string; label: string }[]>;
type State = { q: string; sort: string } & Record<Facet, string[]>;

const EMPTY: State = { q: "", sort: "featured", theme: [], type: [], range: [], fit: [], price: [] };
const NAMES: Record<Facet, string> = { theme: "Category", type: "Product type", range: "Apparel range", fit: "Fit", price: "Price" };
const GARMENTS = new Set<string>(garmentList.map((g) => g.id));

/** Does an item pass every chosen filter, leaving one facet out (to count that facet's options)? */
function passes(it: StoreItem, s: State, skip?: Facet) {
  if (skip !== "theme" && s.theme.length && !s.theme.includes(it.theme)) return false;
  if (skip !== "type" && s.type.length && !it.types.some((t) => s.type.includes(t))) return false;
  if (skip !== "range" && s.range.length && !(it.range && s.range.includes(it.range))) return false;
  if (skip !== "fit" && s.fit.length && !it.fits?.some((f) => s.fit.includes(f))) return false;
  if (skip !== "price" && s.price.length) {
    const price = priceOf(it, s);
    if (!s.price.some((id) => { const b = priceBands.find((x) => x.id === id); return b && price >= b.min && price <= b.max; })) return false;
  }
  return !s.q || matchesSearch(it.words, s.q);
}

function selectedGarment(s: State) {
  return (s.type.find((t) => GARMENTS.has(t)) as GarmentId | undefined) ?? searchedLook(s.q).garment;
}

function priceOf(it: StoreItem, s: State) {
  const garment = it.kind === "design" && selectedGarment(s);
  return garment ? garments[garment].price : it.price;
}

function readUrl(facets: Facet[]): State {
  const p = new URLSearchParams(window.location.search);
  const s: State = { ...EMPTY, q: p.get("q") ?? "", sort: p.get("sort") ?? "featured" };
  for (const f of facets) s[f] = (p.get(f) ?? "").split(",").filter(Boolean);
  return s;
}
function writeUrl(s: State, facets: Facet[]) {
  const p = new URLSearchParams(window.location.search);
  for (const key of ["q", "sort", ...facets]) p.delete(key);
  if (s.q) p.set("q", s.q);
  for (const f of facets) if (s[f].length) p.set(f, s[f].join(","));
  if (s.sort !== "featured") p.set("sort", s.sort);
  const qs = p.toString();
  // Next keeps its own entry in history.state; replacing it with the same state keeps Back working as before.
  const search = qs ? `?${qs}` : "";
  if (window.location.search !== search) history.replaceState(history.state, "", location.pathname + search + location.hash);
}

/**
 * Filters for a store list, after the big marketplaces: facets down the left on a wide screen, each option with how
 * many items it leaves; on a phone, Filter and Sort buttons that stay in reach and a sheet that says how many results
 * it will show. Chosen filters sit above the results as chips to remove one at a time. Everything is in the address,
 * so a filtered list can be shared or come back to.
 */
/** A quick filter shown as a picture above the results (Gloves, Mitts... or Tee, Hoodie...): one tap, one kind. */
export type Quick = { facet: Facet; id: string; label: string; item?: StoreItem };

export function StoreFilters({ items, options, label, sizes, quick = [] }: { items: StoreItem[]; options: Partial<Options>; label: string; sizes?: string; quick?: Quick[] }) {
  const facets = useMemo(() => (Object.keys(options) as Facet[]).filter((f) => (options[f]?.length ?? 0) > 1), [options]);
  const [s, setS] = useState<State>(EMPTY);
  const [sheet, setSheet] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  // The address is read after the page is on screen (the page is static), then kept in step with every change.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setS(readUrl(facets));
    setReady(true);
  }, [facets]);
  useEffect(() => {
    // Back closes a sheet by restoring its previous history entry. Commit the current
    // filters to that entry once the sheet has closed, never to its temporary entry.
    if (ready && !sheet) writeUrl(s, facets);
  }, [ready, sheet, s, facets]);

  const results = useMemo(() => {
    const out = items.filter((it) => passes(it, s));
    const by: Record<string, (a: StoreItem, b: StoreItem) => number> = {
      featured: (a, b) => a.rank - b.rank,
      "price-asc": (a, b) => priceOf(a, s) - priceOf(b, s) || a.rank - b.rank,
      "price-desc": (a, b) => priceOf(b, s) - priceOf(a, s) || a.rank - b.rank,
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return out.sort(by[s.sort] ?? by.featured);
  }, [items, s]);

  // What an option would leave: every other chosen filter, plus this option alone.
  const count = (f: Facet, id: string) => items.filter((it) => passes(it, { ...s, [f]: [id] })).length;
  const toggle = (f: Facet, id: string) =>
    setS((x) => ({ ...x, [f]: x[f].includes(id) ? x[f].filter((v) => v !== id) : [...x[f], id] }));
  const chosen = facets.flatMap((f) => s[f].map((id) => ({ f, id, label: options[f]?.find((o) => o.id === id)?.label ?? id })));
  const clear = () => setS((x) => ({ ...EMPTY, sort: x.sort, q: x.q }));
  // Apparel shows on the garment and the fit filtered for, so "Hoodies" and "Women's" show every design on a woman in a hoodie.
  const garment = selectedGarment(s);
  const fit = s.fit.length === 1 ? (s.fit[0] as FitId) : !s.fit.length ? searchedLook(s.q).fit : undefined;

  // The phone sheet: a native dialog, closed by Back as well as by its own buttons.
  const openSheet = () => {
    dialog.current?.showModal();
    setSheet(true);
    history.pushState({ ...history.state, filterSheet: true }, "");
  };
  const closeSheet = () => {
    if (history.state?.filterSheet) history.back();
    else {
      dialog.current?.close();
      setSheet(false);
    }
  };
  useEffect(() => {
    const onPop = () => {
      if (dialog.current?.open && !history.state?.filterSheet) {
        dialog.current.close();
        setSheet(false);
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const showResults = () => {
    closeSheet();
    top.current?.scrollIntoView({ block: "start" });
  };

  const facetList = (idp: string) =>
    facets.map((f) => (
      <fieldset key={f} className="border-t border-line py-5 first:border-t-0 first:pt-0 lg:first:border-t lg:first:pt-5">
        <legend className="sr-only">{NAMES[f]}</legend>
        <p className="mb-3 font-semibold" aria-hidden>{NAMES[f]}</p>
        <div className="grid gap-1">
          {options[f]!.map((o) => {
            const n = count(f, o.id);
            const on = s[f].includes(o.id);
            return (
              <label key={o.id} htmlFor={`${idp}-${f}-${o.id}`} className={`flex cursor-pointer items-center gap-3 rounded-sm py-1.5 text-[0.95rem] ${!n && !on ? "opacity-40" : ""}`}>
                <input id={`${idp}-${f}-${o.id}`} type="checkbox" checked={on} disabled={!n && !on} onChange={() => toggle(f, o.id)} className="h-[1.1rem] w-[1.1rem] shrink-0 accent-[var(--color-gold)]" />
                <span className="flex-1 text-bone/85">{o.label}</span>
                <span className="tnum text-[0.8rem] text-mute">{n}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
    ));

  const sortSelect = (id: string, className: string) => (
    <label htmlFor={id} className={`relative ${className}`}>
      <span className="sr-only">Sort by</span>
      <select id={id} value={s.sort} onChange={(e) => setS((x) => ({ ...x, sort: e.target.value }))} className="h-11 w-full appearance-none rounded-full border border-bone/15 bg-coal pl-4 pr-9 text-[0.95rem] text-bone focus:outline-none focus-visible:ring-1 focus-visible:ring-gold/60">
        {sorts.map((o) => (
          <option key={o.id} value={o.id}>{o.id === "featured" ? "Sort: Featured" : o.label}</option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[0.7rem] text-mute" aria-hidden>▼</span>
    </label>
  );

  return (
    <div ref={top} className="shell grid grid-cols-1 scroll-mt-28 gap-6 pb-20 lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:gap-12">
      <aside className="hidden lg:sticky lg:top-28 lg:block lg:max-h-[calc(100svh-8rem)] lg:self-start lg:overflow-y-auto lg:pr-2" data-lenis-prevent aria-label="Filters">
        <SearchBox value={s.q} onChange={(q) => setS((x) => ({ ...x, q }))} id="f-q-wide" />
        <div className="mt-5">{facetList("w")}</div>
      </aside>

      <div className="min-w-0">
        {/* Phones: search, then Filter and Sort, kept in reach as the list scrolls. */}
        <div className="store-chips pointer-events-none sticky top-[5.25rem] z-30 -mx-[var(--gutter)] px-[var(--gutter)] py-3 lg:hidden">
          <div className="pointer-events-auto grid gap-2 rounded-[1.6rem] border border-bone/10 bg-coal/[0.97] p-1.5 shadow-[0_18px_50px_-18px_rgb(0_0_0/0.85)]">
            <SearchBox value={s.q} onChange={(q) => setS((x) => ({ ...x, q }))} id="f-q-phone" />
            <div className="grid grid-cols-2 gap-1.5">
              <button type="button" onClick={openSheet} className="flex h-11 items-center justify-center gap-2 rounded-full border border-bone/15 text-[0.95rem] font-semibold">
                <SlidersHorizontal className="h-4 w-4" aria-hidden />
                Filter{chosen.length ? <span className="tnum grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[0.75rem] text-ink">{chosen.length}</span> : null}
              </button>
              {sortSelect("f-sort-phone", "block")}
            </div>
          </div>
        </div>

        {quick.length > 1 && (
          <ul className="no-scrollbar -mx-[var(--gutter)] mb-5 flex gap-2.5 overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:px-0" aria-label="Quick filters">
            {quick.map((k) => {
              const on = s[k.facet].length === 1 && s[k.facet][0] === k.id;
              const n = count(k.facet, k.id);
              return (
                <li key={k.facet + k.id} className="w-[6.75rem] shrink-0 sm:w-32">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setS((x) => ({ ...x, [k.facet]: on ? [] : [k.id] }))}
                    className="group grid w-full gap-2 text-left"
                  >
                    <span className={`studio relative block aspect-[4/5] overflow-hidden rounded-sm outline outline-1 transition-[outline-color] ${on ? "outline-2 outline-gold" : "outline-transparent group-hover:outline-bone/30"}`}>
                      {k.item?.kind === "product" && <ProductThumb product={k.item.product} sizes="8rem" />}
                      {k.item?.kind === "design" && (
                        <ApparelMock
                          design={k.item.design}
                          look={k.facet === "fit" ? { fit: k.id as FitId, garment: garment ?? "tee" } : { fit: fit ?? k.item.fit, garment: GARMENTS.has(k.id) ? (k.id as GarmentId) : "tee" }}
                          sizes="8rem"
                        />
                      )}
                    </span>
                    <span className="flex items-baseline justify-between gap-2 text-[0.9rem]">
                      <span className={on ? "font-semibold text-gold" : "font-semibold"}>{k.label}</span>
                      <span className="tnum text-[0.75rem] text-mute">{n}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 pb-5 pt-2 lg:pt-0">
          <p className="tnum text-[0.95rem] text-bone/70" aria-live="polite">
            {results.length} {results.length === 1 ? "result" : "results"}
            {s.q && <> for “{s.q}”</>}
          </p>
          {chosen.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Chosen filters">
              {chosen.map((c) => (
                <li key={c.f + c.id}>
                  <button type="button" onClick={() => toggle(c.f, c.id)} className="flex items-center gap-1.5 rounded-full bg-bone/[0.08] py-1.5 pl-3 pr-2 text-[0.85rem] text-bone hover:bg-bone/[0.14]" aria-label={`Remove ${c.label}`}>
                    {c.label}
                    <X className="h-3.5 w-3.5 text-mute" aria-hidden />
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={clear} className="link py-1.5 text-[0.85rem] text-bone/70">Clear all</button>
              </li>
            </ul>
          )}
          {sortSelect("f-sort-wide", "ml-auto hidden w-56 lg:block")}
        </div>

        {results.length ? (
          <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 sm:gap-y-10 md:grid-cols-3 xl:grid-cols-4" aria-label={label}>
            {results.map((it) => (
              <li key={it.key}>
                <ItemCard item={it} garment={it.theme === "apparel" ? garment : undefined} fit={fit} sizes={sizes} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="grid justify-items-start gap-4 border border-line bg-coal p-8">
            <h2 className="display display-sm">No matching products</h2>
            <p className="text-bone/70">{s.q ? "Try a shorter product name or clear your search." : "Remove a filter to see more products."}</p>
            <div className="flex flex-wrap gap-3">
              {s.q && <button type="button" onClick={() => setS((x) => ({ ...x, q: "" }))} className="btn btn-primary">Clear search</button>}
              {chosen.length > 0 && <button type="button" onClick={clear} className="btn btn-line">Clear filters</button>}
            </div>
          </div>
        )}
      </div>

      <dialog
        ref={dialog}
        className="filter-sheet"
        data-lenis-prevent
        aria-label="Filters"
        onCancel={(e) => {
          e.preventDefault();
          closeSheet();
        }}
        onClick={(e) => e.target === dialog.current && closeSheet()}
      >
        {sheet && (
          <div className="flex max-h-[85dvh] flex-col">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="display display-sm">Filter</h2>
              <button type="button" onClick={closeSheet} className="grid h-10 w-10 place-items-center rounded-full border border-bone/15" aria-label="Close the filters">
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">{facetList("p")}</div>
            <div className="grid grid-cols-[auto_1fr] gap-3 border-t border-line px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
              <button type="button" onClick={clear} className="btn btn-line" disabled={!chosen.length}>Clear</button>
              <button type="button" onClick={showResults} className="btn btn-primary justify-center">
                Show {results.length} {results.length === 1 ? "result" : "results"}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}

function SearchBox({ value, onChange, id }: { value: string; onChange: (q: string) => void; id: string }) {
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">Search these products</label>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" aria-hidden />
      <input
        id={id}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        placeholder="Search this selection"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-full border border-bone/10 bg-ink/60 pl-11 pr-11 text-base text-bone placeholder:text-mute focus:outline-none focus-visible:ring-1 focus-visible:ring-gold/60 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => { onChange(""); document.getElementById(id)?.focus(); }}
          className="absolute right-0 top-0 grid h-11 w-11 place-items-center rounded-full text-mute hover:text-bone">
          <X className="h-4 w-4" aria-hidden />
        </button>
      )}
    </div>
  );
}
