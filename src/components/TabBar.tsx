"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { House, Menu, Store } from "lucide-react";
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

/** The logo's star, solid: the mark on the Apply disc. */
function SolidStar({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
      <polygon points="12,1.6 14.6,8.6 22.4,8.6 16.1,13.3 18.5,20.9 12,16.4 5.5,20.9 7.9,13.3 1.6,8.6 9.4,8.6" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

type Tab = { id: TabId; label: string; href?: string; Icon?: React.ComponentType<{ className?: string; strokeWidth?: number }> };

const TABS: Tab[] = [
  { id: "home", label: "Home", href: "/", Icon: House },
  { id: "train", label: "Train", href: "/train/", Icon: Glove },
  { id: "apply", label: "Apply", href: "/apply/" },
  { id: "store", label: "Store", href: "/store/", Icon: Store },
  { id: "menu", label: "Menu", Icon: Menu },
];
const APPLY = TABS.findIndex((t) => t.id === "apply");

/**
 * The phone's tab bar: a floating capsule of dark glass at the foot of the screen, the way current iPhone apps carry
 * theirs. Home, Train, Store and Menu either side, and in the middle the club's own mark: a gold disc with the star,
 * for the one thing the site exists to do, applying to train. It is always one thumb's reach away.
 *
 * The full bar is there nearly all the time. Only a long, steady run down the page makes it step aside the way an
 * iOS 26 bar does: the current tab shrinks into a circle at the leading corner (the small sound player tucks in beside
 * it) and the gold Apply disc waits on its own at the trailing corner. The moment scrolling stops, turns upward or
 * reaches the end of the page, or the circle is tapped, the bar springs back open. Tapping the tab you're on goes
 * to its first screen, or back to the top if you're already there. Hidden on wide screens, inside the application and
 * checkout, and while the keyboard is up.
 *
 * Legibility comes first (the common failing of glass bars): the glass is dark and dense, the words are full size and
 * bright, and a soft dark fade rises behind the bar so busy photographs never run straight into it. The lens answers
 * the finger on touch-down, sliding to the tab being pressed before the page has even changed.
 */
export function TabBar({ min, hidden, onExpand, onMenu }: { min: boolean; hidden: boolean; onExpand: () => void; onMenu: (from?: HTMLElement) => void }) {
  const pathname = usePathname();
  const active = tabFor(pathname);
  const index = Math.max(0, TABS.findIndex((t) => t.id === active));

  const bar = useRef<HTMLElement>(null);
  // Touch-down: the lens slides under the finger at once, and swells a little, as a native tab bar's does.
  const press = (i: number | null, x?: number) => {
    const el = bar.current;
    if (!el) return;
    if (i == null) {
      el.removeAttribute("data-pressing");
      el.style.removeProperty("--p");
    } else {
      // Where the finger landed, for the glow in the glass: one layout read on touch-down, nothing written before it.
      if (x != null) el.style.setProperty("--tx", `${x - el.getBoundingClientRect().left}px`);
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
        style={{ "--i": index, "--a": APPLY } as React.CSSProperties}
      >
        <span className="tab-glass" aria-hidden />
        <span className="tab-lens" aria-hidden />
        <ul className="tab-items">
          {TABS.map((t, i) => {
            const on = t.id === active;
            const apply = t.id === "apply";
            // Pressing a tab other than the one you're on previews the move; the shrunk bar's circle stays put. The
            // Apply disc answers with its own press instead of the lens.
            const pressHandlers = apply
              ? {}
              : {
                  onPointerDown: (e: React.PointerEvent) => {
                    if (e.button === 0 && !min) press(i, e.clientX);
                  },
                  // Lifted on another place's tab, the lens stays there while that page arrives, rather than springing back.
                  onPointerUp: () => (t.href && !on ? bar.current?.removeAttribute("data-pressing") : press(null)),
                  onPointerCancel: () => press(null),
                  // A touch "leaves" right after it lifts; only a finger sliding off a held tab cancels the preview.
                  onPointerLeave: () => {
                    if (bar.current?.hasAttribute("data-pressing")) press(null);
                  },
                };
            const content = apply ? (
              <>
                <span className="tab-apply-disc">
                  <SolidStar className="h-[1.15rem] w-[1.15rem]" />
                </span>
                <span className="tab-label">{t.label}</span>
              </>
            ) : (
              <>
                <span className="tab-icon relative">{t.Icon && <t.Icon className="h-[1.5rem] w-[1.5rem]" strokeWidth={on ? 2.1 : 1.85} />}</span>
                <span className="tab-label">{t.label}</span>
              </>
            );
            return (
              <li key={t.id} className={`tab-cell ${apply ? "tab-cell-apply" : ""}`} data-active={on}>
                {t.href ? (
                  <Link
                    href={t.href}
                    className={`tab-item ${apply ? "tab-apply" : ""}`}
                    {...pressHandlers}
                    aria-label={apply ? "Apply to train" : undefined}
                    aria-current={on ? "page" : undefined}
                    // Switching tabs cross-fades; the tab you're on returns to its first screen like a step back. Apply
                    // opens like a page pushed on top.
                    data-nav={apply ? undefined : on ? "back" : "tab"}
                    onClick={(e) => {
                      if (min && on) {
                        e.preventDefault();
                        onExpand();
                        return;
                      }
                      haptic();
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
                    onClick={(e) => {
                      if (min && on) return onExpand();
                      haptic();
                      onMenu(e.currentTarget);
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
