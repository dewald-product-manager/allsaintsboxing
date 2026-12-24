"use client";

import { usePathname } from "next/navigation";
import { ViewTransition, useEffect, useLayoutEffect } from "react";
import { ROUTE_EVENT, clearNav, isStepping, markNav, type NavKind } from "@/lib/transitions";

type ReactVTDocument = Document & { __reactViewTransition?: { finished: Promise<void> } | null };

/**
 * The page-change plumbing behind the app-like transitions (see lib/transitions.ts).
 *
 * - A tap on a link of ours writes which way the page will move: forward by default; a link can say otherwise with
 *   data-nav="back" or "tab"; links inside a sheet cross-fade, since the sheet dropping away is the movement.
 * - After each new page is on screen it announces itself (the in-app back button waits for that), and the direction
 *   is cleared once the animation has played.
 * - One empty boundary that changes with every page, so React runs a view transition for every navigation and the
 *   whole screen (the root) animates as one picture. Nothing on the page is captured separately, apart from the bars
 *   and the product photo that travels into its page.
 */
export function NavEvents() {
  const pathname = usePathname();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement) || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      const kind = (a.dataset.nav as NavKind | undefined) ?? (a.closest("dialog") ? "tab" : "forward");
      markNav(kind);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useLayoutEffect(() => {
    window.dispatchEvent(new Event(ROUTE_EVENT));
    // React's own transition for this page change, if one is running: clear the direction when it ends.
    // The back button's transition clears it itself; with no transition at all there is nothing to wait for.
    const t = (document as ReactVTDocument).__reactViewTransition;
    if (t) t.finished.finally(clearNav);
    else if (!isStepping()) clearNav();
  }, [pathname]);

  return (
    <ViewTransition key={pathname} default="none">
      <span hidden />
    </ViewTransition>
  );
}
