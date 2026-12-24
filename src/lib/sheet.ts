"use client";

// Bottom sheets on a phone (the cart, the menu, the store's filters): native <dialog>s that rise from the bottom,
// follow a finger dragging them down, and close with an exit animation instead of vanishing.

import { useEffect } from "react";

const phone = () => window.matchMedia("(max-width: 63.99rem)").matches;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Plays the dialog's exit (down off the screen on a phone, out to the side for the desktop cart) and then closes it.
 * Safe to call twice: the second call waits for the first.
 */
export function closeSheet(d: HTMLDialogElement | null): Promise<void> {
  if (!d || !d.open) return Promise.resolve();
  const pending = (d as HTMLDialogElement & { _closing?: Promise<void> })._closing;
  if (pending) return pending;
  if (reduced()) {
    d.close();
    return Promise.resolve();
  }
  const p = new Promise<void>((resolve) => {
    d.dataset.closing = "";
    let timer = 0;
    const done = () => {
      d.removeEventListener("animationend", onEnd);
      window.clearTimeout(timer);
      d.close();
      delete d.dataset.closing;
      d.style.removeProperty("translate");
      d.style.removeProperty("--drag");
      (d as HTMLDialogElement & { _closing?: Promise<void> })._closing = undefined;
      resolve();
    };
    const onEnd = (e: AnimationEvent) => {
      if (e.target === d) done();
    };
    d.addEventListener("animationend", onEnd);
    timer = window.setTimeout(done, 450);
  });
  (d as HTMLDialogElement & { _closing?: Promise<void> })._closing = p;
  return p;
}

/**
 * Drag a phone's bottom sheet down to dismiss it. The grab bar and title row ([data-sheet-handle]) always drag; the
 * scrolling content ([data-sheet-scroll]) drags only when it is already at its top and the finger moves down, so
 * scrolling the list is never mistaken for a dismiss. Past a quarter of the sheet's height, or with a flick faster than
 * 0.4 px/ms, it closes through `onDismiss`; otherwise it springs back (the numbers are Vaul's, which match iOS).
 * Pulling up gives a little and resists. Anything marked [data-sheet-ignore] keeps its own gesture.
 */
export function useSheetDrag(ref: React.RefObject<HTMLDialogElement | null>, onDismiss: () => void) {
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    let startY = 0, height = 0, lastY = 0, lastT = 0, velocity = 0, offset = 0, openedAt = 0, scrolledAt = 0;
    let state: "idle" | "maybe" | "drag" = "idle";
    let scroller: HTMLElement | null = null;

    // A sheet that has only just opened, or a list that was scrolling a moment ago, isn't dragged.
    const onOpen = new MutationObserver(() => { if (d.open) openedAt = performance.now(); });
    onOpen.observe(d, { attributes: true, attributeFilter: ["open"] });
    const onScroll = () => { scrolledAt = performance.now(); };
    d.addEventListener("scroll", onScroll, { capture: true, passive: true });

    const onStart = (e: TouchEvent) => {
      state = "idle";
      if (!phone() || e.touches.length !== 1 || d.dataset.closing !== undefined) return;
      const now = performance.now();
      if (now - openedAt < 500) return;
      const t = e.target as Element;
      if (t.closest("[data-sheet-ignore], input, textarea, select")) return;
      scroller = t.closest<HTMLElement>("[data-sheet-scroll]");
      const handle = t.closest("[data-sheet-handle]");
      // iOS reports a negative scrollTop while the list bounces at its top.
      if (!handle && scroller && (scroller.scrollTop > 0 || now - scrolledAt < 100)) return;
      state = "maybe";
      startY = lastY = e.touches[0].clientY;
      lastT = e.timeStamp;
      velocity = 0;
    };

    const onMove = (e: TouchEvent) => {
      if (state === "idle") return;
      const y = e.touches[0].clientY;
      if (state === "maybe") {
        const dy = y - startY;
        // Moving up, or the list has scrolled after all: it's a scroll, not a dismiss.
        if (dy < -2 || (scroller && scroller.scrollTop > 0)) {
          state = "idle";
          return;
        }
        if (dy < 10) return;
        state = "drag";
        startY = y;
        height = d.offsetHeight; // read once: reading it on every move would force a style recalc per frame
        d.dataset.dragging = "";
      }
      e.preventDefault();
      const raw = y - startY;
      // Down follows the finger; up gives a few pixels and stiffens, as a native sheet does at its top detent.
      offset = raw >= 0 ? raw : -Math.max(0, 8 * (Math.log(-raw + 1) - 2));
      d.style.translate = `0 ${offset}px`;
      d.style.setProperty("--drag", String(Math.min(1, offset / height)));
      const dt = e.timeStamp - lastT;
      if (dt > 0) velocity = 0.7 * ((y - lastY) / dt) + 0.3 * velocity;
      lastY = y;
      lastT = e.timeStamp;
    };

    const onEnd = () => {
      if (state !== "drag") {
        state = "idle";
        return;
      }
      state = "idle";
      delete d.dataset.dragging;
      if (offset > height * 0.25 || velocity > 0.4) {
        onDismiss();
      } else {
        d.dataset.settling = "";
        d.style.removeProperty("translate");
        d.style.removeProperty("--drag");
        window.setTimeout(() => delete d.dataset.settling, 400);
      }
      offset = 0;
    };

    d.addEventListener("touchstart", onStart, { passive: true });
    d.addEventListener("touchmove", onMove, { passive: false });
    d.addEventListener("touchend", onEnd);
    d.addEventListener("touchcancel", onEnd);
    return () => {
      onOpen.disconnect();
      d.removeEventListener("scroll", onScroll, { capture: true });
      d.removeEventListener("touchstart", onStart);
      d.removeEventListener("touchmove", onMove);
      d.removeEventListener("touchend", onEnd);
      d.removeEventListener("touchcancel", onEnd);
    };
  }, [ref, onDismiss]);
}

/**
 * A sheet's step in the history, so the phone's Back closes it instead of leaving the page. Opening pushes a step
 * (same address, Next's state kept); Back fires `onBack`; closing by hand should call `leave()` to take the step back.
 */
export function sheetHistory(key: string) {
  return {
    push() {
      if (!history.state?.[key]) history.pushState({ ...history.state, [key]: true }, "");
    },
    /** True when the sheet's step is the current one. */
    current: () => Boolean(history.state?.[key]),
    leave() {
      if (history.state?.[key]) history.back();
    },
  };
}
