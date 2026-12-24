"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Inertia scrolling for mouse and trackpad on desktop. Touch devices and visitors who prefer
 * reduced motion keep native scrolling. Dialogs opt out with data-lenis-prevent.
 */
export function SmoothScroll() {
  const lenis = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    // lerp 0.17: the page catches up with the wheel in about a fifth of a second, close behind the hand (0.125 still read
    // as a slight lag); a wheel notch travels its native distance (multiplier 1).
    const l = new Lenis({ lerp: 0.17, wheelMultiplier: 1, anchors: { offset: -80 } });
    lenis.current = l;
    // Tick only while there is a scroll to animate. An always-on loop would keep the page producing frames (and the
    // browser re-checking every observer) with nothing moving; this one sleeps a few frames after the page settles and
    // wakes on the next wheel, key, click (anchor links) or programmatic glide.
    let raf = 0;
    let idle = 0;
    const loop = (t: number) => {
      l.raf(t);
      idle = l.isScrolling ? 0 : idle + 1;
      raf = idle > 12 ? 0 : requestAnimationFrame(loop);
    };
    const wake = () => {
      idle = 0;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const wakeOn = ["wheel", "keydown", "pointerdown", "scroll"] as const;
    for (const type of wakeOn) window.addEventListener(type, wake, { passive: true, capture: true });
    wake();
    // Stop the page underneath while a modal dialog (menu, cart) is open.
    const watch = new MutationObserver(() => {
      if (document.querySelector("dialog[open]")) l.stop();
      else l.start();
    });
    watch.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    // "Back to top" (the rail's star) glides up with the same easing as the wheel.
    const toTop = (e: Event) => {
      e.preventDefault();
      l.scrollTo(0, { duration: 1.2 });
      wake();
    };
    window.addEventListener("scroll-to-top", toTop);
    return () => {
      cancelAnimationFrame(raf);
      for (const type of wakeOn) window.removeEventListener(type, wake, { capture: true });
      watch.disconnect();
      window.removeEventListener("scroll-to-top", toTop);
      l.destroy();
      lenis.current = null;
    };
  }, []);

  // A new page starts at the top.
  useEffect(() => {
    if (!window.location.hash) lenis.current?.scrollTo(0, { immediate: true, force: true });
  }, [pathname]);

  return null;
}
