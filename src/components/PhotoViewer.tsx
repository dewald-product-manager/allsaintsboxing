"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { sheetHistory } from "@/lib/sheet";

type VTDocument = Document & { startViewTransition?: (update: () => void) => { finished: Promise<void>; ready: Promise<void> } };

const viewerHistory = sheetHistory("photoViewer");
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const NAME = "zoom-photo";

/** The largest picture in an <img>'s srcset (the viewer shows the photo as large as the screen allows). */
function largest(img: HTMLImageElement) {
  let best = img.currentSrc || img.src;
  let bestW = 0;
  for (const part of img.srcset.split(",")) {
    const [url, w] = part.trim().split(/\s+/);
    const n = parseInt(w, 10);
    if (url && n > bestW) {
      best = url;
      bestW = n;
    }
  }
  return best;
}

/**
 * Tap a photo to see it whole. Any photo drawn with <Img zoom> carries a button over it; pressing it grows the photo
 * out of its place on the page into the full screen (a shared-element view transition), on black. Tap, Escape, the
 * close button, the phone's Back or a swipe down sends it back where it came from. The picture on screen first is the
 * one the page already has, so the move starts at once; the sharpest version takes its place as soon as it arrives.
 */
export function PhotoViewer() {
  const ref = useRef<HTMLDialogElement>(null);
  const shown = useRef<HTMLImageElement>(null);
  const source = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const d = ref.current;
    const big = shown.current;
    if (!d || !big) return;
    const doc = document as VTDocument;

    let y0 = 0, dy = 0, t0 = 0, dragging = false;

    const swap = (way: "in" | "out", update: () => void) => {
      if (!doc.startViewTransition || reduced()) return update();
      const root = document.documentElement;
      root.dataset.vt = `zoom-${way}`;
      const t = doc.startViewTransition(update);
      t.finished.finally(() => delete root.dataset.vt);
      return t;
    };

    const open = (img: HTMLImageElement) => {
      if (d.open) return;
      source.current = img;
      dy = 0;
      big.src = img.currentSrc || img.src;
      big.alt = img.alt;
      d.style.setProperty("--r", String(img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1.5));
      img.style.viewTransitionName = NAME;
      const t = swap("in", () => {
        img.style.viewTransitionName = "";
        big.style.viewTransitionName = NAME;
        d.showModal();
        viewerHistory.push();
      });
      const sharp = largest(img);
      const upgrade = () => {
        if (sharp === big.src || !d.open) return;
        const pre = new Image();
        pre.src = sharp;
        pre.decode().then(() => { if (d.open && source.current === img) big.src = sharp; }, () => {});
      };
      if (t) t.finished.finally(upgrade);
      else upgrade();
    };

    const close = () => {
      if (!d.open || d.dataset.closing !== undefined) return;
      const img = source.current;
      d.dataset.closing = "";
      const done = () => {
        delete d.dataset.closing;
        d.style.removeProperty("--pull");
        big.style.removeProperty("translate");
      };
      const t = swap("out", () => {
        big.style.viewTransitionName = "";
        if (img && img.isConnected) img.style.viewTransitionName = NAME;
        d.close();
      });
      if (t) t.finished.finally(() => { if (img) img.style.viewTransitionName = ""; done(); });
      else done();
    };

    // Closing by hand takes back the viewer's history step; the phone's Back closes it through popstate.
    const dismiss = () => {
      if (viewerHistory.current()) history.back();
      else close();
    };
    const onPop = () => {
      if (d.open && !history.state?.photoViewer) close();
    };

    const onClick = (e: MouseEvent) => {
      const btn = (e.target as Element | null)?.closest?.("[data-zoom]");
      if (!btn) return;
      const img = btn.parentElement?.querySelector<HTMLImageElement>("picture img");
      if (!img) return;
      e.preventDefault();
      open(img);
    };

    // A swipe down drags the photo with the finger and dims the black behind it; far or fast enough, it goes back.
    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      dragging = true;
      y0 = e.touches[0].clientY;
      t0 = e.timeStamp;
      dy = 0;
      d.dataset.dragging = "";
    };
    const onMove = (e: TouchEvent) => {
      if (!dragging) return;
      if (e.touches.length !== 1) {
        dragging = false; // a pinch: leave it to the browser
        return;
      }
      dy = Math.max(0, e.touches[0].clientY - y0);
      if (dy > 0) e.preventDefault();
      big.style.translate = `0 ${dy}px`;
      d.style.setProperty("--pull", String(Math.min(1, dy / 320)));
    };
    const onEnd = (e: TouchEvent) => {
      if (!dragging) return;
      dragging = false;
      delete d.dataset.dragging;
      const fast = dy / Math.max(1, e.timeStamp - t0) > 0.5;
      if (dy > 110 || (fast && dy > 30)) dismiss();
      else {
        big.style.removeProperty("translate");
        d.style.removeProperty("--pull");
      }
    };

    const onCancel = (e: Event) => {
      e.preventDefault();
      dismiss();
    };
    const onDialogClick = (e: MouseEvent) => {
      // Any tap on the viewer closes it, except on the close button, which does the same through its own handler.
      if ((e.target as Element).closest("[data-viewer-close]")) return;
      if (dy > 8) return; // the end of a drag that sprang back
      dismiss();
    };
    const closeBtn = d.querySelector<HTMLButtonElement>("[data-viewer-close]");
    const onCloseBtn = () => dismiss();

    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onPop);
    d.addEventListener("cancel", onCancel);
    d.addEventListener("click", onDialogClick);
    closeBtn?.addEventListener("click", onCloseBtn);
    d.addEventListener("touchstart", onStart, { passive: true });
    d.addEventListener("touchmove", onMove, { passive: false });
    d.addEventListener("touchend", onEnd);
    d.addEventListener("touchcancel", onEnd);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPop);
      d.removeEventListener("cancel", onCancel);
      d.removeEventListener("click", onDialogClick);
      closeBtn?.removeEventListener("click", onCloseBtn);
      d.removeEventListener("touchstart", onStart);
      d.removeEventListener("touchmove", onMove);
      d.removeEventListener("touchend", onEnd);
      d.removeEventListener("touchcancel", onEnd);
    };
  }, []);

  return (
    <dialog ref={ref} className="viewer" aria-label="Photo" data-lenis-prevent>
      <img ref={shown} alt="" className="viewer-img" decoding="async" />
      <button type="button" data-viewer-close className="viewer-close glass-button" aria-label="Close photo">
        <X className="h-[1.2rem] w-[1.2rem]" strokeWidth={2.2} aria-hidden />
      </button>
    </dialog>
  );
}
