"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { House, Menu, ShoppingBag, Store } from "lucide-react";
import { useCart } from "@/lib/cart";
import { haptic } from "@/lib/haptics";
import { tabFor, type TabId } from "@/lib/nav";

/** A boxing glove in the same drawing style as the other tab icons: the fist, the thumb's seam and the cuff. */
function Glove(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M6 15V10a7 7 0 0 1 7-7h.5A5.5 5.5 0 0 1 19 8.5v3A3.5 3.5 0 0 1 15.5 15Z" />
      <path d="M6 10.5h4.25a2.25 2.25 0 0 1 0 4.5" />
      <path d="M7.5 15h9.5v4.5a1.5 1.5 0 0 1-1.5 1.5H9a1.5 1.5 0 0 1-1.5-1.5Z" />
    </svg>
  );
}

type Tab = { id: TabId; label: string; href?: string; Icon: React.ComponentType<{ className?: string; strokeWidth?: number }> };

const TABS: Tab[] = [
  { id: "home", label: "Home", href: "/", Icon: House },
  { id: "train", label: "Train", href: "/train/", Icon: Glove },
  { id: "store", label: "Store", href: "/store/", Icon: Store },
  { id: "bag", label: "Cart", Icon: ShoppingBag },
  { id: "menu", label: "Menu", Icon: Menu },
];

/**
 * The phone's tab bar: a floating glass capsule at the foot of the screen, the way current iPhone apps carry theirs.
 * Five places, each an icon and a word. Scrolling down shrinks it to one circle holding the current tab, out of the
 * reading's way; scrolling up, reaching the end of the page or tapping the circle brings it back. Tapping the tab
 * you're on goes to its first screen, or back to the top if you're already there. Hidden on wide screens, inside the
 * application and checkout, and while the keyboard is up.
 *
 * Legibility comes first (the common failing of glass bars): the glass is dark and dense, the words are full size and
 * bright, and a soft dark fade rises behind the bar so busy photographs never run straight into it. The lens answers
 * the finger on touch-down, sliding to the tab being pressed before the page has even changed.
 */
export function TabBar({ min, hidden, onExpand, onMenu, bumps }: { min: boolean; hidden: boolean; onExpand: () => void; onMenu: () => void; bumps: number }) {
  const pathname = usePathname();
  const active = tabFor(pathname);
  const index = Math.max(0, TABS.findIndex((t) => t.id === active));
  const { count, ready, setOpen } = useCart();

  const bar = useRef<HTMLElement>(null);
  // Touch-down: the lens slides under the finger at once, and swells a little, as a native tab bar's does.
  const press = (i: number | null) => {
    const el = bar.current;
    if (!el) return;
    if (i == null) {
      el.removeAttribute("data-pressing");
      el.style.removeProperty("--p");
    } else {
      el.setAttribute("data-pressing", "");
      el.style.setProperty("--p", String(i));
    }
  };

  // The new page has arrived: the lens now follows the current tab again.
  useEffect(() => press(null), [pathname]);

  const toTop = () => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

  return (
    <>
    {/* The scroll edge: the page darkens softly towards the foot of the screen behind the bar. */}
    <span className="tab-edge lg:hidden" data-hidden={hidden} data-min={min} aria-hidden />
    <nav
      ref={bar}
      aria-label="Tabs"
      className="tab-bar lg:hidden"
      data-min={min}
      data-hidden={hidden}
      inert={hidden}
      style={{ "--i": index } as React.CSSProperties}
    >
      <span className="tab-glass" aria-hidden />
      <span className="tab-lens" aria-hidden />
      <ul className="tab-items">
        {TABS.map((t, i) => {
          const on = t.id === active;
          // Pressing a tab other than the one you're on previews the move; the shrunk bar's circle stays put.
          const pressHandlers = {
            onPointerDown: (e: React.PointerEvent) => {
              if (e.button === 0 && !min) press(i);
            },
            // Lifted on another place's tab, the lens stays there while that page arrives, rather than springing back.
            onPointerUp: () => (t.href && !on ? bar.current?.removeAttribute("data-pressing") : press(null)),
            onPointerCancel: () => press(null),
            // A touch "leaves" right after it lifts; only a finger sliding off a held tab cancels the preview.
            onPointerLeave: () => {
              if (bar.current?.hasAttribute("data-pressing")) press(null);
            },
          };
          const content = (
            <>
              <span className="tab-icon relative">
                <t.Icon className="h-[1.45rem] w-[1.45rem]" strokeWidth={on ? 2.1 : 1.8} />
                {t.id === "bag" && ready && count > 0 && (
                  <span key={bumps} className={`tab-badge tnum ${bumps ? "bag-bump" : ""}`}>{count}</span>
                )}
              </span>
              <span className="tab-label">{t.label}</span>
            </>
          );
          return (
            <li key={t.id} className="tab-cell" data-active={on}>
              {t.href ? (
                <Link
                  href={t.href}
                  className="tab-item"
                  {...pressHandlers}
                  aria-current={on ? "page" : undefined}
                  // Switching tabs cross-fades; the tab you're on returns to its first screen like a step back.
                  data-nav={on ? "back" : "tab"}
                  onClick={(e) => {
                    if (min && on) {
                      e.preventDefault();
                      onExpand();
                      return;
                    }
                    if (pathname === t.href) {
                      e.preventDefault();
                      toTop();
                    }
                  }}
                >
                  {content}
                </Link>
              ) : (
                <button
                  type="button"
                  className="tab-item"
                  {...pressHandlers}
                  aria-haspopup="dialog"
                  aria-label={t.id === "bag" ? `Bag, ${ready ? count : 0} items` : undefined}
                  onClick={() => {
                    if (min && on) return onExpand();
                    haptic();
                    if (t.id === "bag") setOpen(true);
                    else onMenu();
                  }}
                >
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
    </>
  );
}
