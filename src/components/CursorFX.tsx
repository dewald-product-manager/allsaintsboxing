"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// The pointer itself is a CSS cursor (globals.css). This adds the two things CSS cursors can't do:
// a punch "bang" on click, and a turning star while the page loads or a form sends.

// A fine impact mark: a hairline ring that opens out and eight short ticks thrown off it.
const TICKS = "M36.0 29.0L40.6 30.9M29.0 36.0L30.9 40.6M19.0 36.0L17.1 40.6M12.0 29.0L7.4 30.9M12.0 19.0L7.4 17.1M19.0 12.0L17.1 7.4M29.0 12.0L30.9 7.4M36.0 19.0L40.6 17.1";
const BANG = `<svg viewBox="0 0 48 48" fill="none" stroke="#e3c486" stroke-linecap="round"><circle class="bang-ring" cx="24" cy="24" r="9" stroke-width="1.5"/><path class="bang-lines" d="${TICKS}" stroke-width="1.5"/></svg>`;

const STAR = "50,4 61.8,33.8 93.7,35.8 69,56.2 77,87.2 50,70 23,87.2 31,56.2 6.3,35.8 38.2,33.8";

const NAV_TIMEOUT = 10000;

export function CursorFX() {
  const pathname = usePathname();
  const navPending = useRef(false);
  const update = useRef<() => void>(() => {});

  // A route change means the navigation that set the star has landed.
  useEffect(() => {
    navPending.current = false;
    update.current();
  }, [pathname]);

  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const root = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");

    const star = document.createElement("div");
    star.className = "cursor-star";
    star.setAttribute("aria-hidden", "true");
    star.innerHTML = `<svg viewBox="0 0 100 100"><polygon points="${STAR}" fill="#e2b353" stroke="#0b0b0c" stroke-width="6" stroke-linejoin="round"/></svg>`;
    document.body.append(star);

    let x = -100, y = -100, frame = 0, busy = false, navTimer = 0;
    let loading = document.readyState !== "complete";

    const place = () => {
      frame = 0;
      star.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    const setBusy = () => {
      const next = loading || navPending.current || !!document.querySelector('[aria-busy="true"]');
      if (next === busy) return;
      busy = next;
      if (busy) { place(); root.setAttribute("data-busy", ""); } else root.removeAttribute("data-busy");
    };
    update.current = () => { clearTimeout(navTimer); setBusy(); };

    const onMove = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      if (busy && !frame) frame = requestAnimationFrame(place);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || reduced.matches) return;
      const t = e.target as Element | null;
      if (t?.closest("input, textarea, select, canvas, [contenteditable]")) return;
      const bang = document.createElement("div");
      bang.className = "punch-bang";
      bang.setAttribute("aria-hidden", "true");
      bang.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      bang.style.setProperty("--r", `${Math.round(Math.random() * 20 - 10)}deg`);
      bang.innerHTML = BANG;
      document.body.append(bang);
      setTimeout(() => bang.remove(), 450);
    };

    // An in-site link to another page: show the star until the new page arrives.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      navPending.current = true;
      setBusy();
      clearTimeout(navTimer);
      navTimer = window.setTimeout(() => { navPending.current = false; setBusy(); }, NAV_TIMEOUT);
    };

    const onLoad = () => { loading = false; setBusy(); };
    // Forms mark their send button aria-busy while a request is out; loading placeholders arrive with it set.
    // Checked at most once a frame, however many changes arrive.
    let check = 0;
    const watch = new MutationObserver(() => {
      if (!check) check = requestAnimationFrame(() => { check = 0; setBusy(); });
    });
    watch.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-busy"] });

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown, { passive: true });
    addEventListener("click", onClick, { capture: true });
    if (loading) addEventListener("load", onLoad, { once: true });
    // Returning with the back button can restore a page that was mid-navigation.
    const onShow = () => { navPending.current = false; loading = false; setBusy(); };
    addEventListener("pageshow", onShow);
    setBusy();

    return () => {
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("click", onClick, { capture: true });
      removeEventListener("load", onLoad);
      removeEventListener("pageshow", onShow);
      watch.disconnect();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(check);
      clearTimeout(navTimer);
      root.removeAttribute("data-busy");
      star.remove();
      update.current = () => {};
    };
  }, []);

  return null;
}
