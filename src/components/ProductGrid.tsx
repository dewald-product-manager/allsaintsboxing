"use client";

import { Fragment, useRef } from "react";
import type { Product } from "@/data/products";
import { ProductCard } from "./ProductCard";
import { CategoryNav } from "./ShopHeader";

type Props = {
  products: Product[];
  /** Show the sticky bar with the category pills (this one marked current). */
  toolbar?: { active?: string };
  /** Morph each card's photo into its product page. Only where every product appears once on the page. */
  morph?: boolean;
  className?: string;
  sizes?: string;
  label: string;
  /** Editorial tiles set into the grid, each before the product at its index (past the end: after the last one). */
  tiles?: { at: number; node: React.ReactNode }[];
};

/**
 * A grid of products. On a mouse, the card under the pointer stays lit while the rest dim, and a small label follows
 * the pointer across the photo.
 */
export function ProductGrid({ products, toolbar, morph, className = "", sizes, label, tiles = [] }: Props) {
  const frame = useRef(0);
  const last = useRef<HTMLElement | null>(null);

  // The label that follows the pointer: one rAF per frame, written straight to the photo's style.
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    // The card's link covers the whole card, so the pointer is over the link: find the photo from the card.
    const media = (e.target as HTMLElement).closest(".card")?.querySelector<HTMLElement>(".card-img");
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      if (last.current && last.current !== media) delete last.current.dataset.pointer;
      last.current = media ?? null;
      if (!media) return;
      const r = media.getBoundingClientRect();
      // The label shows only while the pointer is over the photo itself, not the name and price below it.
      media.dataset.pointer = clientY <= r.bottom ? "in" : "out";
      media.style.setProperty("--tx", `${Math.round(clientX - r.left + 14)}px`);
      media.style.setProperty("--ty", `${Math.round(clientY - r.top + 14)}px`);
    });
  };
  const onPointerLeave = () => {
    cancelAnimationFrame(frame.current);
    if (last.current) delete last.current.dataset.pointer;
    last.current = null;
  };

  return (
    <>
      {/* About twenty products: the categories are the only way in a range this size needs, no sort and no filters. */}
      {toolbar && (
        <div className="store-chips shell pointer-events-none sticky top-[5.25rem] z-30 py-4">
          <CategoryNav active={toolbar.active} />
        </div>
      )}
      <ul
        className={`spotlight grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 sm:gap-y-10 md:grid-cols-3 ${toolbar ? "xl:grid-cols-4" : ""} ${className}`}
        aria-label={label}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        {products.map((p, i) => (
          <Fragment key={p.slug}>
            {tiles.filter((t) => t.at === i).map((t) => t.node)}
            <li>
              <ProductCard product={p} morph={morph} sizes={sizes} />
            </li>
          </Fragment>
        ))}
        {tiles.filter((t) => t.at >= products.length).map((t) => t.node)}
      </ul>
    </>
  );
}
