"use client";

import Link from "next/link";
import { useState } from "react";
import { Img } from "./Img";

export type IndexItem = { key: string; name: string; display: string; summary: string; href: string; image: string; imageAlt: string };

/**
 * Programme index. On desktop the names sit dimmed until hovered or focused, when gold wipes across
 * the word and its photo wipes up in the sticky panel beside the list. On phones it is a plain list.
 */
export function ProgrammeIndex({ items }: { items: IndexItem[] }) {
  const [active, setActive] = useState(0);
  const current = items[active];

  return (
    <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
      <ul className="border-t border-line">
        {items.map((p, i) => (
          <li key={p.key} className="border-b border-line">
            <Link
              href={p.href}
              data-active={i === active}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="pi-row group grid grid-cols-[1fr_auto] items-center gap-6 py-5 lg:py-6"
            >
              <span className="grid gap-2">
                <span className="pi-name display relative block text-[clamp(2.8rem,7.2vw,7rem)] leading-[0.86]">
                  {p.display}
                  <span className="pi-fill gold-text absolute inset-0" aria-hidden>
                    {p.display}
                  </span>
                </span>
                <span className="text-bone/70 lg:hidden">{p.summary}</span>
              </span>
              <span className="relative block h-24 w-[4.5rem] overflow-hidden rounded-sm lg:hidden">
                <Img name={p.image} alt="" sizes="72px" />
              </span>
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
              Explore {current.name.toLowerCase()}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
