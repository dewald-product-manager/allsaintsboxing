"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/**
 * A row of cards that slides sideways: swiped on a phone (each card snaps to the edge, the next one peeks in so you
 * can see there's more), arrows on a wide screen. Native scrolling throughout, so keys, trackpads and touch all work.
 */
export function Carousel({ label, children, wide }: { label: string; children: React.ReactNode[]; wide?: boolean }) {
  const track = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let f = 0;
    const read = () => {
      f = 0;
      setEnds({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    };
    const onScroll = () => { if (!f) f = requestAnimationFrame(read); };
    read();
    el.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(onScroll);
    ro.observe(el);
    return () => { cancelAnimationFrame(f); el.removeEventListener("scroll", onScroll); ro.disconnect(); };
  }, []);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: reduce ? "auto" : "smooth" });
  };

  const arrow = "grid h-11 w-11 place-items-center rounded-full border border-bone/25 text-bone transition-[border-color,opacity,background-color] hover:border-bone hover:bg-bone/[0.06] disabled:pointer-events-none disabled:opacity-25";
  return (
    <div className="relative">
      <ul
        ref={track}
        aria-label={label}
        className="carousel no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-3 overflow-x-auto overscroll-x-contain px-[var(--gutter)] sm:gap-4 lg:mx-0 lg:scroll-px-0 lg:px-0"
      >
        {children.map((c, i) => (
          <li key={i} className={`shrink-0 snap-start ${wide ? "w-[78%] sm:w-[46%] lg:w-[31.5%]" : "w-[44%] sm:w-[31%] lg:w-[23.5%] xl:w-[18.8%]"}`}>
            {c}
          </li>
        ))}
      </ul>
      {!(ends.start && ends.end) && (
        <div className="pointer-events-none absolute -top-[4.25rem] right-0 hidden gap-2 lg:flex">
          <button type="button" className={`pointer-events-auto ${arrow}`} onClick={() => step(-1)} disabled={ends.start} aria-label={`Back through ${label.toLowerCase()}`}>
            <ArrowLeft className="h-4 w-4" aria-hidden />
          </button>
          <button type="button" className={`pointer-events-auto ${arrow}`} onClick={() => step(1)} disabled={ends.end} aria-label={`More ${label.toLowerCase()}`}>
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
