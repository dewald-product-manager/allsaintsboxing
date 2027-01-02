"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import {
  apparelSlug,
  artFor,
  artSet,
  artSrc,
  colours,
  coloursFor,
  designById,
  designPath,
  fitList,
  fits,
  garmentList,
  garments,
  lookFor,
  lookFromParams,
  lookKey,
  lookParams,
  mockSet,
  mockSrc,
  optionId,
  rangeBySlug,
  type ColourId,
  type Design,
  type Look,
} from "@/data/apparel";
import { site } from "@/data/site";
import { BASE } from "@/lib/base";
import { useCart } from "@/lib/cart";
import { zar } from "@/lib/format";

const NEAR = 1; // designs either side of the one in view whose photographs are in the page (and so downloaded)
const SIZES = "(min-width: 64rem) 46vw, 92vw";
const lookId = (l: Look) => `${l.fit}-${lookKey(l)}`;

/**
 * One range's designs, worn. Every photograph in a look has the same model, garment, pose and light, so swiping
 * dissolves one print into the next while the person and the background stay put: the next design fades in over the
 * last as the finger moves, exactly as far as the finger has gone. Choosing another fit, garment, cut or colour
 * cross-fades to that photograph once it has arrived. The address follows the design and the look on screen.
 *
 * The swipe is a native scroller laid invisibly over the photograph (touch, trackpads, keys and snapping all behave
 * as the platform does); the photographs follow its position, three at a time. Under them lies the last photograph
 * that was fully shown, so a photograph still on its way never leaves a gap.
 */
export function ApparelViewer({ range, ids, start: startAt }: { range: string; ids: string[]; start: number }) {
  const list = ids.map((id) => designById(id)).filter((x): x is Design => Boolean(x));
  const start = Math.max(0, Math.min(list.length - 1, startAt));
  const r = rangeBySlug(range);
  const { add } = useCart();
  const [index, setIndex] = useState(start); // the design at rest
  const [near, setNear] = useState(start); // the design nearest the swipe
  const [look, setLook] = useState<Look>(() => lookFor(range));
  const [under, setUnder] = useState(() => ({ i: start, look: lookFor(range) }));
  const [size, setSize] = useState<string>();
  const [missing, setMissing] = useState(false);
  const [inView, setInView] = useState(true);
  const scroller = useRef<HTMLDivElement>(null);
  const slots = useRef(new Map<number, HTMLImageElement>());
  const settled = useRef({ index: start, look: lookFor(range) });
  const target = useRef<number | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const sizesBox = useRef<HTMLFieldSetElement>(null);
  const mounted = useRef(false);
  const uid = useId();

  const d = list[index];
  const g = garments[look.garment];
  const f = fits[look.fit];
  const cut = g.cuts.find((c) => c.id === look.cut) ?? g.cuts[0];
  const available = coloursFor(range, look);

  // Each photograph's share of the picture, from the scroller's position: the design under the finger's last page
  // fully shown, the next one faded in by however far the swipe has gone. One write per photograph, once a frame.
  const paint = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const p = el.scrollLeft / Math.max(1, el.clientWidth);
    slots.current.forEach((img, i) => {
      const off = i - p;
      img.style.opacity = String(off <= 0 ? (off > -1 ? 1 : 0) : Math.max(0, 1 - off));
    });
  }, []);

  // The photograph at rest becomes the one underneath, once it is fully shown.
  const settleUnder = useCallback(() => {
    const { index: i, look: l } = settled.current;
    const img = slots.current.get(i);
    if (!img || img.dataset.shown === undefined || img.dataset.look !== lookId(l)) return;
    setUnder((u) => (u.i === i && lookId(u.look) === lookId(l) ? u : { i, look: l }));
  }, []);

  // A photograph is shown once it has arrived and been decoded, fading in over whatever is below it.
  const watch = useCallback(
    (img: HTMLImageElement) => {
      if (img.dataset.waiting !== undefined || img.dataset.loaded !== undefined) return;
      img.dataset.waiting = "";
      const loaded = () => {
        if (!img.isConnected) return;
        img.dataset.loaded = "";
        const shown = () => {
          img.dataset.shown = "";
          settleUnder();
        };
        // Reduced motion has no fade, so there is nothing to wait for.
        if (img.getAnimations().length) img.addEventListener("animationend", shown, { once: true });
        else shown();
      };
      img.decode().then(loaded, loaded);
    },
    [settleUnder],
  );

  useLayoutEffect(() => {
    paint();
  });

  // Start on this page's design (unless the visitor has already swiped), and in the look the address asks for.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el && el.scrollLeft === 0 && start) el.scrollLeft = start * el.clientWidth;
    const want = lookFromParams(range, new URLSearchParams(window.location.search));
    settled.current.look = want;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLook((l) => (lookId(l) === lookId(want) ? l : want));
  }, [range, start]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let frame = 0;
    let timer = 0;
    const ends = "onscrollend" in window;
    const nearest = () => Math.min(list.length - 1, Math.max(0, Math.round(el.scrollLeft / Math.max(1, el.clientWidth))));
    // At rest: that design is the page's design.
    const rest = () => {
      clearTimeout(timer);
      const i = nearest();
      target.current = null;
      if (i !== settled.current.index) {
        settled.current.index = i;
        setIndex(i);
        setMissing(false);
      }
      settleUnder();
    };
    const onScroll = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          paint();
          setNear(nearest());
        });
      // Browsers without scrollend: at rest once the scrolling has stopped for a moment.
      if (!ends) {
        clearTimeout(timer);
        timer = window.setTimeout(rest, 120);
      }
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("scrollend", rest);
    const ro = new ResizeObserver(() => {
      el.scrollLeft = settled.current.index * el.clientWidth;
      paint();
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("scrollend", rest);
      ro.disconnect();
    };
  }, [paint, settleUnder, list.length]);

  // Keep the tab title in step with the current design, including links to a specific garment.
  useEffect(() => {
    if (d) document.title = `${d.name} ${g.label} – ${zar(g.price)} | ${site.shortName}`;
  }, [d, g]);

  // The address follows the design and the look (replaced, not added, so Back still leaves the page). Not on the
  // first render: the look in the address hasn't been read yet.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (!d) return;
    const url = `${designPath(d)}${lookParams(look)}`;
    if (BASE + url !== window.location.pathname + window.location.search) history.replaceState(history.state, "", BASE + url);
  }, [d, look]);

  useEffect(() => {
    const el = button.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio > 0.6), { rootMargin: "0px 0px -84px 0px", threshold: [0, 0.6, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!d) return null;

  const go = (i: number) => {
    const el = scroller.current;
    if (!el) return;
    const to = Math.max(0, Math.min(list.length - 1, i));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = target.current ?? index;
    target.current = to;
    // A neighbour slides across; further away jumps straight there, so the designs between aren't all downloaded.
    el.scrollTo({ left: to * el.clientWidth, behavior: reduce || Math.abs(to - from) > 1 ? "instant" : "smooth" });
  };

  const choose = (want: Partial<Look>) => {
    const next = lookFor(range, { ...look, ...want });
    if (lookId(next) === lookId(look)) return;
    settled.current.look = next;
    setLook(next);
    setMissing(false);
  };

  const chosenSize = size && f.sizes.includes(size) ? size : undefined;
  const needs = !chosenSize;
  const onAdd = () => {
    if (needs) {
      setMissing(true);
      const box = sizesBox.current;
      box?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      box?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
      return;
    }
    add(apparelSlug(d, look.garment), optionId(look, chosenSize), 1);
  };

  const pill =
    "grid min-h-11 cursor-pointer place-items-center whitespace-nowrap rounded-full border px-4 text-[0.95rem] transition-colors duration-200 hover:border-bone/45 has-[:checked]:border-bone has-[:checked]:bg-bone has-[:checked]:text-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold";
  const lo = Math.max(0, near - NEAR);
  const hi = Math.min(list.length - 1, near + NEAR);
  const u = list[under.i] ?? d;

  return (
    <div className="grid gap-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14 xl:gap-20">
      <div className="grid content-start gap-4">
        <div className="viewer-stage studio relative aspect-[4/5] overflow-hidden">
          {/* Underneath: the last photograph fully shown. */}
          <picture key={`u-${u.id}-${lookId(under.look)}`}>
            <source type="image/avif" srcSet={mockSet(u, under.look)} sizes={SIZES} />
            <img src={mockSrc(u, under.look, 600, "webp")} alt="" fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          </picture>
          {list.slice(lo, hi + 1).map((x, k) => {
            const i = lo + k;
            return (
              <picture key={`${x.id}-${lookId(look)}`}>
                <source type="image/avif" srcSet={mockSet(x, look)} sizes={SIZES} />
                <img
                  ref={(n) => {
                    if (!n) return;
                    slots.current.set(i, n);
                    watch(n);
                    return () => {
                      if (slots.current.get(i) === n) slots.current.delete(i);
                    };
                  }}
                  src={mockSrc(x, look, 600, "webp")}
                  alt=""
                  data-look={lookId(look)}
                  fetchPriority={i === index ? "high" : "low"}
                  decoding="async"
                  className="viewer-slot absolute inset-0 h-full w-full object-cover"
                />
              </picture>
            );
          })}

          {/* The swipe: an invisible scroller the size of the photograph, one page per design. */}
          <div
            ref={scroller}
            className="no-scrollbar absolute inset-0 z-[2] flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label={`${r?.name ?? "Designs"}: swipe, or use the arrow keys, to change the design`}
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
              e.preventDefault();
              go((target.current ?? index) + (e.key === "ArrowRight" ? 1 : -1));
            }}
          >
            {list.map((x) => (
              <div key={x.id} className="h-full w-full shrink-0 snap-center snap-always" aria-hidden />
            ))}
          </div>

          <p className="tnum pointer-events-none absolute left-4 top-4 z-[3] rounded-full bg-ink/70 px-3 py-1 text-[0.8rem] text-bone/80" aria-live="polite">
            <span className="sr-only">Design </span>
            {index + 1} / {list.length}
            <span className="sr-only">: {d.name}</span>
          </p>
          <div className="pointer-events-none absolute inset-x-4 top-1/2 z-[3] hidden -translate-y-1/2 justify-between lg:flex">
            <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className="pointer-events-auto grid h-12 w-12 place-items-center rounded-full bg-ink/70 text-bone transition-[opacity,background-color] hover:bg-ink disabled:opacity-0" aria-label="Previous design">
              <ArrowLeft className="h-5 w-5" aria-hidden />
            </button>
            <button type="button" onClick={() => go(index + 1)} disabled={index === list.length - 1} className="pointer-events-auto grid h-12 w-12 place-items-center rounded-full bg-ink/70 text-bone transition-[opacity,background-color] hover:bg-ink disabled:opacity-0" aria-label="Next design">
              <ArrowRight className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>

        {/* Every design in the range, as its artwork: tap one to go straight to it. */}
        <ul className="no-scrollbar -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:flex-wrap lg:px-0" aria-label={`Designs in ${r?.name}`}>
          {list.map((x, i) => {
            const a = artFor(x);
            return (
              <li key={x.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === index ? "true" : undefined}
                  aria-label={x.name}
                  className={`studio relative grid h-16 w-14 place-items-center overflow-hidden rounded-sm border transition-colors ${i === index ? "border-gold" : "border-transparent hover:border-bone/30"}`}
                >
                  {a && (
                    <picture>
                      <source type="image/avif" srcSet={artSet(a, "avif")} sizes="56px" />
                      <img src={artSrc(a, 480, "webp")} alt="" loading="lazy" decoding="async" className="h-[82%] w-[82%] object-contain" />
                    </picture>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="grid content-start gap-6 lg:sticky lg:top-28 lg:self-start">
        <div className="grid gap-3">
          <p className="text-[0.95rem] text-bone/70">{r?.name}</p>
          <h1 className="display text-[clamp(2.2rem,3.6vw,3.6rem)] leading-[0.92]">
            {d.name} <span className="text-bone/55">{g.label}</span>
          </h1>
          <p className="tnum text-xl font-semibold text-gold">{zar(g.price)}</p>
          <p className="text-bone/75">{r?.line}</p>
        </div>

        <fieldset className="grid gap-3">
          <legend className="mb-3 text-mute">
            Garment: <span className="text-bone">{g.label}</span>
          </legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {garmentList.map((x) => (
              <label key={x.id} className={`${pill} gap-0 border-line py-2 leading-tight`}>
                <input type="radio" name={`${uid}-g`} value={x.id} checked={look.garment === x.id} onChange={() => choose({ garment: x.id })} className="sr-only" />
                <span>{x.label}</span>
                <span className="tnum text-[0.8rem] opacity-70">{zar(x.price)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
          <fieldset className="grid gap-3">
            <legend className="mb-3 text-mute">
              Fit: <span className="text-bone">{f.label}</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {fitList.map((x) => (
                <label key={x.id} className={`${pill} border-line`}>
                  <input type="radio" name={`${uid}-f`} value={x.id} checked={look.fit === x.id} onChange={() => choose({ fit: x.id })} className="sr-only" />
                  {x.label}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="grid gap-3">
            <legend className="mb-3 text-mute">
              Colour: <span className="text-bone">{colours[look.colour].label}</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(colours) as ColourId[]).map((c) => {
                const ok = available.includes(c);
                return (
                  <label key={c} className={`${pill} !grid-flow-col gap-2 border-line ${ok ? "" : "pointer-events-none opacity-35"}`}>
                    <input type="radio" name={`${uid}-c`} value={c} checked={look.colour === c} disabled={!ok} onChange={() => choose({ colour: c })} className="sr-only" />
                    <span className="h-4 w-4 rounded-full border border-bone/30" style={{ background: colours[c].swatch }} aria-hidden />
                    {colours[c].label}
                    {!ok && <span className="sr-only"> (not made in this cut)</span>}
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>

        <fieldset className="grid gap-3">
          <legend className="mb-3 text-mute">
            Cut: <span className="text-bone">{cut.label}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {g.cuts.map((c) => (
              <label key={c.id} className={`${pill} border-line`}>
                <input type="radio" name={`${uid}-k`} value={c.id} checked={look.cut === c.id} onChange={() => choose({ cut: c.id })} className="sr-only" />
                {c.label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset ref={sizesBox} className="grid scroll-mt-32 gap-3">
          <legend className="mb-3 flex w-full items-baseline justify-between gap-4">
            <span className="text-mute">
              Size
              {chosenSize && (
                <>
                  : <span className="text-bone">{chosenSize}</span>
                </>
              )}
            </span>
            {missing && needs && (
              <span className="text-[0.9rem] font-semibold text-gold-hi" role="alert">
                Choose a size first
              </span>
            )}
          </legend>
          <div className="flex flex-wrap gap-2">
            {f.sizes.map((s) => (
              <label key={s} className={`${pill} min-w-[4.25rem] ${missing && needs ? "border-gold/70" : "border-line"}`}>
                <input
                  type="radio"
                  name={`${uid}-s`}
                  value={s}
                  checked={chosenSize === s}
                  onChange={() => {
                    setSize(s);
                    setMissing(false);
                  }}
                  className="sr-only"
                />
                {s}
              </label>
            ))}
          </div>
        </fieldset>

        <button ref={button} type="button" className="btn btn-primary w-full justify-center" onClick={onAdd}>
          {needs ? "Choose a size" : "Add to cart"} <span aria-hidden>·</span> <span className="tnum">{zar(g.price)}</span>
        </button>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t border-line pt-5 text-[0.95rem]">
          <dt className="text-mute">Range</dt>
          <dd>
            {r?.name}, {r?.style.toLowerCase()}
          </dd>
          <dt className="text-mute">Fit</dt>
          <dd>
            {f.label}, {cut.label.toLowerCase()} cut
          </dd>
          <dt className="text-mute">Print</dt>
          <dd>The design, on the {g.print.toLowerCase()}</dd>
        </dl>
      </div>

      {/* Phones: the same button at the foot of the screen whenever the main one is out of view. */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-coal/[0.97] px-[var(--gutter)] pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 transition-transform duration-300 ease-out lg:hidden ${inView ? "translate-y-full" : "translate-y-0"}`}
        aria-hidden={inView}
        inert={inView}
      >
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold leading-tight">
              {d.name} {g.label}
            </p>
            <p className="small tnum truncate text-mute">
              {f.label} {cut.label.toLowerCase()}, {colours[look.colour].label.toLowerCase()}
              {chosenSize ? `, ${chosenSize}` : ""} · {zar(g.price)}
            </p>
          </div>
          <button type="button" className="btn btn-primary shrink-0" onClick={onAdd}>
            {needs ? "Choose size" : "Add to cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
