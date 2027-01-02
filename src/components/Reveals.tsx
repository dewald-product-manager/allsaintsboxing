"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

/**
 * Scroll reveals and photo arrival, for the whole page:
 * - adds .in to [data-reveal] and [data-clip] elements as they scroll into view;
 * - starts each lazy photo loading a screen and a half before it arrives, whatever distance the browser's own lazy
 *   loading would wait for, so a quick flick down the page lands on photos rather than empty frames;
 * - fades in each photo (<Img>) still on its way, over its own colour, once it has fully arrived (globals.css,
 *   .img-pic). A photo that is already there is left alone, so nothing that is showing ever blinks.
 * - pauses the always-on loops (the ticker, the round badge's words, the open-now dots) while they are off screen:
 *   a loop that keeps running out of sight still makes the browser redo the page's layers on every frame of a scroll.
 * Elements added later (store filters, carousels, sheets) are picked up too.
 */
export function Reveals() {
  const pathname = usePathname();
  useLayoutEffect(() => {
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll("[data-reveal], [data-clip]").forEach((el) => el.classList.add("in"));
      return;
    }
    // Arm the hidden state only once this component can also reveal it.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px 32px 0px", threshold: 0 },
    );
    const runway = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLImageElement).loading = "eager";
          runway.unobserve(e.target);
        }
      },
      { rootMargin: "150% 0px" },
    );
    const LOOPS = ".ticker, .spin-badge-words, .live-ping, .live-ping-slow";
    const loops = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.toggleAttribute("data-off", !e.isIntersecting);
      },
      { rootMargin: "10% 0px" },
    );
    const arrive = (img: HTMLImageElement) => {
      const pic = img.parentElement;
      if (!pic?.classList.contains("img-pic") || pic.hasAttribute("data-fade")) return;
      if (img.complete && img.naturalWidth > 0) return; // already here
      pic.setAttribute("data-fade", "");
      // Shown once it can be painted in one go; a photo that fails keeps its colour rather than a broken frame.
      img.addEventListener("load", () => (img.decode?.() ?? Promise.resolve()).catch(() => {}).then(() => pic.setAttribute("data-loaded", "")), { once: true });
    };
    const scan = (root: ParentNode) => {
      root.querySelectorAll<HTMLElement>("[data-reveal]:not(.in), [data-clip]:not(.in)").forEach((el) => io.observe(el));
      root.querySelectorAll(LOOPS).forEach((el) => loops.observe(el));
      root.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => {
        runway.observe(img);
        arrive(img);
      });
    };
    // Client-side navigations do not run the initial inline script. Avoid hiding the new
    // first screen during a page transition or when restoring an earlier scroll position.
    document.querySelectorAll("[data-reveal]:not([data-shown]):not(.in), [data-clip]:not(.in)").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0 && r.right > 0 && r.left < innerWidth) el.classList.add("in");
    });
    document.documentElement.classList.add("reveal-ready");
    scan(document);
    const mo = new MutationObserver((records) => {
      for (const r of records)
        for (const n of r.addedNodes) {
          if (!(n instanceof Element)) continue;
          if (n.matches("[data-reveal]:not(.in), [data-clip]:not(.in)")) io.observe(n);
          if (n.matches(LOOPS)) loops.observe(n);
          if (n instanceof HTMLImageElement && n.loading === "lazy") {
            runway.observe(n);
            arrive(n);
          }
          if (n.firstElementChild) scan(n);
        }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      document.documentElement.classList.remove("reveal-ready");
      io.disconnect();
      runway.disconnect();
      loops.disconnect();
      mo.disconnect();
    };
  }, [pathname]);
  return null;
}
