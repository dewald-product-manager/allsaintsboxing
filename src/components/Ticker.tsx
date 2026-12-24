"use client";

import { Pause, Play } from "lucide-react";
import { useState } from "react";
import { Star } from "./Star";

/** A gold band of real schedule facts that scrolls slowly, with a pause control (WCAG 2.2.2). Ink type on gold. */
export function Ticker({ items }: { items: string[] }) {
  const [paused, setPaused] = useState(false);
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <li key={i} className="flex items-center">
          <span className="display px-7 text-[clamp(1.5rem,3vw,2.5rem)] leading-none text-ink">{t}</span>
          <Star className="h-4 w-4 text-ink/70" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="ticker-wrap ticker-gold relative overflow-hidden py-4 lg:py-5" data-paused={paused}>
      <div className="ticker">
        {row(false)}
        {row(true)}
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-ink text-gold-hi hover:text-bone"
        aria-label={paused ? "Play scrolling schedule" : "Pause scrolling schedule"}
      >
        {paused ? <Play className="h-3.5 w-3.5" aria-hidden /> : <Pause className="h-3.5 w-3.5" aria-hidden />}
      </button>
    </div>
  );
}
