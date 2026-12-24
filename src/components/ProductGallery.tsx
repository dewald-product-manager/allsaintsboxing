"use client";

import { X } from "lucide-react";
import { ViewTransition, useEffect, useRef, useState } from "react";
import type { Product } from "@/data/products";
import { productShots } from "@/lib/product-shots";
import { ProductThumb } from "./ProductImage";

/**
 * The product's photos on the studio ground. On a phone they sit side by side and swipe, the next one showing at
 * the edge so it is plain there are more, with a thin bar of segments below; on a wide
 * screen they stack, so scrolling the page walks through them while the details and the buy box stay put.
 * The first photo continues the card the visitor clicked (a shared-element morph). Tapping a photo opens the set
 * full screen on black, where it can be pinched and zoomed; the cross, Escape or the phone's Back closes it.
 */
export function ProductGallery({ product }: { product: Product }) {
  const shots = productShots(product);
  const count = Math.max(shots.length, 1);
  const [at, setAt] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const sizes = "(min-width: 64rem) 42vw, 100vw";

  const [zoom, setZoom] = useState<number | null>(null);
  const viewer = useRef<HTMLDialogElement>(null);

  // Open the viewer on the photo that was tapped. Like the cart, it adds a step to the history so Back closes it.
  useEffect(() => {
    const d = viewer.current;
    if (!d || zoom === null) return;
    if (!d.open) d.showModal();
    if (!history.state?.photoViewer) history.pushState({ ...history.state, photoViewer: true }, "");
    const list = d.querySelector<HTMLElement>("[data-viewer-track]");
    if (list) list.scrollLeft = zoom * list.clientWidth;
    const onPop = () => {
      if (!history.state?.photoViewer) {
        d.close();
        setZoom(null);
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [zoom]);

  const closeViewer = () => {
    if (history.state?.photoViewer) history.back();
    else {
      viewer.current?.close();
      setZoom(null);
    }
  };

  // Once a frame at most, however many scroll events a swipe sends.
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const onScroll = () => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const el = track.current;
      const slide = el?.firstElementChild as HTMLElement | null;
      if (!el || !slide || el.scrollWidth <= el.clientWidth) return;
      const step = slide.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
      setAt(Math.min(count - 1, Math.round(el.scrollLeft / step)));
    });
  };

  return (
    <div className="relative">
      <div
        ref={track}
        onScroll={onScroll}
        className={`no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory gap-2 overflow-x-auto px-[var(--gutter)] [scroll-padding-inline:var(--gutter)] sm:mx-0 sm:px-0 sm:[scroll-padding-inline:0] lg:grid lg:gap-3 lg:overflow-visible`}
        aria-label={`${product.name} photos`}
        role={count > 1 ? "region" : undefined}
        tabIndex={count > 1 ? 0 : undefined}
      >
        {Array.from({ length: count }, (_, i) => {
          const frame = (
            <div className="studio relative aspect-[4/5] w-full overflow-hidden">
              <ProductThumb product={product} index={i} sizes={sizes} priority={i === 0} />
              {shots[i] && (
                <button
                  type="button"
                  onClick={() => setZoom(i)}
                  className="absolute inset-0 z-[1] cursor-zoom-in outline-none focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold"
                  aria-label={`View photo ${i + 1} of ${count} full screen`}
                />
              )}
            </div>
          );
          return (
            <div key={i} className={`shrink-0 snap-start ${count > 1 ? "w-[86%] sm:w-full" : "w-full"}`}>
              {i === 0 ? (
                <ViewTransition name={`product-${product.slug}`} share="morph" default="none">
                  {frame}
                </ViewTransition>
              ) : (
                frame
              )}
            </div>
          );
        })}
      </div>
      {/* Phones: where you are in the photos, as a thin bar of segments under them. */}
      {count > 1 && (
        <div className="mt-3 flex gap-1 lg:hidden" aria-hidden>
          {Array.from({ length: count }, (_, i) => (
            <span key={i} className={`h-[2px] flex-1 rounded-full transition-colors duration-300 ${i === at ? "bg-bone" : "bg-bone/15"}`} />
          ))}
        </div>
      )}

      {shots.length > 0 && (
        <dialog
          ref={viewer}
          className="photo-viewer"
          aria-label={`${product.name} photos, full screen`}
          data-lenis-prevent
          onCancel={(e) => {
            e.preventDefault();
            closeViewer();
          }}
        >
          {zoom !== null && (
            <>
              <div data-viewer-track className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto">
                {shots.map((s, i) => (
                  <div key={s.name} className="relative h-full w-full shrink-0 snap-center">
                    <ProductThumb product={product} index={i} sizes="100vw" contain />
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={closeViewer}
                className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full border border-bone/15 bg-ink/80 text-bone hover:border-bone/40"
                aria-label="Close full screen photos"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </>
          )}
        </dialog>
      )}
    </div>
  );
}
