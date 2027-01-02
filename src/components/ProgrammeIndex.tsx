"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Img } from "./Img";

export type IndexItem = { key: string; name: string; display: string; summary: string; href: string; image: string; imageAlt: string };

/**
 * Programme index. On desktop the names sit dimmed until hovered or focused, when gold wipes across
 * the word and its photo wipes up in the sticky panel beside the list. On phones and tablets it is a shelf of cards.
 */
export function ProgrammeIndex({ items }: { items: IndexItem[] }) {
  const [active, setActive] = useState(0);
  const current = items[active];
  // Ignore rows merely crossed on the way to another one. Keyboard selection remains immediate.
  const pending = useRef(0);
  const cancel = () => window.clearTimeout(pending.current);
  useEffect(() => cancel, []);
  const preview = (i: number) => {
    cancel();
    pending.current = window.setTimeout(() => setActive(i), 65);
  };

  return (
    <div className="grid min-w-0 grid-cols-1 gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
      <Shelf items={items} />
      <ul className="hidden border-t border-line lg:block">
        {items.map((p, i) => (
          <li key={p.key} className="border-b border-line">
            <Link
              href={p.href}
              data-active={i === active}
              onPointerEnter={(e) => { if (e.pointerType === "mouse") preview(i); }}
              onPointerLeave={cancel}
              onFocus={() => { cancel(); setActive(i); }}
              className="pi-row group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-5 lg:py-6"
            >
              <span className="pi-name display relative block text-[clamp(2.8rem,6.8vw,7rem)] leading-[0.86]">
                {p.display}
                <span className="pi-fill gold-text absolute inset-0" aria-hidden>
                  {p.display}
                </span>
              </span>
              <ArrowUpRight className="pi-arrow" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>

      <div className="hidden lg:block">
        <div className="sticky top-28 grid gap-6">
          <div className="relative aspect-[4/5]">
            <div className="absolute inset-0 overflow-hidden rounded-[3px] bg-steel">
              {items.map((p, i) => (
                <div key={p.key} className="pi-img absolute inset-0" data-active={i === active}>
                  <Img name={p.image} alt={i === active ? p.imageAlt : ""} sizes="40vw" className="grade" />
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-4" aria-live="polite">
            <p key={current.key} className="pi-caption max-w-sm text-lg text-bone/85">{current.summary}</p>
            <Link href={current.href} className="link justify-self-start text-bone">
              View {current.name.toLowerCase()}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Phones and tablets: a shelf of cards swiped sideways, the way an app browses a collection. Each card is the
 * programme's photo with its name and line underneath, on plain black. The next card peeks in from the edge, and the
 * dots under the shelf say where you are; tapping a dot moves there.
 */
function Shelf({ items }: { items: IndexItem[] }) {
  const [at, setAt] = useState(0);
  const shelf = useRef<HTMLUListElement>(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const step = () => {
    const el = shelf.current;
    const first = el?.firstElementChild as HTMLElement | null;
    const second = first?.nextElementSibling as HTMLElement | null;
    return first && second ? second.offsetLeft - first.offsetLeft : 1;
  };
  const onScroll = () => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const el = shelf.current;
      if (!el) return;
      // At the far end the last card may not reach the snap line, so the last dot lights when the shelf can go no further.
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      setAt(end ? items.length - 1 : Math.max(0, Math.min(items.length - 1, Math.round(el.scrollLeft / step()))));
    });
  };
  const go = (i: number) => {
    const el = shelf.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: i * step(), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className="grid min-w-0 grid-cols-1 gap-5 lg:hidden">
      <ul ref={shelf} className="pi-shelf" onScroll={onScroll}>
        {items.map((p, i) => (
          <li key={p.key} className="pi-card" data-reveal suppressHydrationWarning style={{ "--d": `${Math.min(i, 2) * 70}ms` } as React.CSSProperties}>
            <Link href={p.href} className="grid gap-4">
              <span className="pi-card-photo relative block aspect-[4/5] overflow-hidden bg-steel">
                <Img name={p.image} alt="" sizes="(min-width: 40rem) 22rem, 80vw" className="grade" />
              </span>
              <span className="grid gap-2 pr-2">
                <span className="flex items-center justify-between gap-2">
                  <span className="display text-[2.35rem] leading-[0.9]">{p.display}</span>
                  <ArrowUpRight className="h-5 w-5 text-gold-hi" aria-hidden />
                </span>
                <span className="text-bone/75">{p.summary}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="pi-dots" role="group" aria-label="Programmes">
        {items.map((p, i) => (
          <button key={p.key} type="button" aria-label={`Show ${p.name.toLowerCase()}`} aria-current={i === at || undefined} onClick={() => go(i)}>
            <span />
          </button>
        ))}
      </div>
    </div>
  );
}
