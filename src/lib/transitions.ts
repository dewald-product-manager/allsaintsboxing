// Page changes on a phone move the way a native app's do: a page you open slides in from the right over the one
// you were on, "back" slides it away again, and switching tabs is a quick cross-fade. Desktops keep the soft fade.
//
// React runs the view transition for every in-site navigation (NavEvents keeps one boundary that changes with the
// page). Which way it moves is written on <html data-nav> just before the navigation starts, and the CSS in
// globals.css picks the animation from it. History steps (the browser's Back, a swipe) are left to the browser:
// React doesn't animate them, and phones draw their own. The in-app back button animates its own step.

import { FROM_KEY } from "@/components/BackLink";

export type NavKind = "forward" | "back" | "tab";

/** Fired after a new page has been put on screen (layout effect of the path change). */
export const ROUTE_EVENT = "asb:route";

const phone = () => window.matchMedia("(max-width: 63.99rem)").matches;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let fallback = 0;
let stepping = false;

/** True while the back button's own transition is running (it clears the direction itself). */
export const isStepping = () => stepping;

/** Tags the next page change with its direction. Cleared once that change has finished animating. */
export function markNav(kind: NavKind) {
  const root = document.documentElement;
  root.dataset.nav = kind;
  window.clearTimeout(fallback);
  // A tap that never turns into a navigation (same page, a failed load) mustn't leave the tag behind.
  fallback = window.setTimeout(() => delete root.dataset.nav, 4000);
}

export function clearNav() {
  window.clearTimeout(fallback);
  delete document.documentElement.dataset.nav;
}

/**
 * Whether the page before this one in the history is one of ours, so "back" can step back to it (and the store
 * comes back as it was left). The Navigation API knows exactly; elsewhere the page we came from is remembered.
 */
export function canGoBack(): boolean {
  const nav = (window as Window & { navigation?: { canGoBack?: boolean } }).navigation;
  if (nav && typeof nav.canGoBack === "boolean") return nav.canGoBack;
  try {
    const from = sessionStorage.getItem(FROM_KEY) ?? "";
    return Boolean(from && from !== location.pathname);
  } catch {
    return false;
  }
}

type VTDocument = Document & { startViewTransition?: (update: () => Promise<void> | void) => { finished: Promise<void> } };

/** One step back in the history, sliding the page away to the right on a phone. */
export function stepBack() {
  const doc = document as VTDocument;
  if (!doc.startViewTransition || !phone() || reduced()) {
    history.back();
    return;
  }
  const from = location.pathname;
  markNav("back");
  stepping = true;
  const t = doc.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        let timer = 0;
        const done = () => {
          window.removeEventListener(ROUTE_EVENT, done);
          window.removeEventListener("popstate", samePage);
          window.clearTimeout(timer);
          resolve();
        };
        // The page underneath is the same address (a sheet's history step): nothing new will render.
        const samePage = () => {
          if (location.pathname === from) window.setTimeout(done, 50);
        };
        timer = window.setTimeout(done, 1200);
        window.addEventListener(ROUTE_EVENT, done);
        window.addEventListener("popstate", samePage);
        history.back();
      }),
  );
  t.finished.finally(() => {
    stepping = false;
    clearNav();
  });
}
