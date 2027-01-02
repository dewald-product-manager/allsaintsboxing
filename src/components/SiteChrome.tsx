"use client";

import Link from "next/link";
import { FROM_KEY } from "@/components/BackLink";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Menu, ShoppingBag, UserRound, X } from "lucide-react";
import { nav, site } from "@/data/site";
import { asset } from "@/lib/base";
import { useCart } from "@/lib/cart";
import { isFlow, isRootScreen, parentOf, titleFor } from "@/lib/nav";
import { closeSheet, sheetHistory, useSheetDrag } from "@/lib/sheet";
import { canGoBack, stepBack } from "@/lib/transitions";
import { Img } from "./Img";
import { LogoHeader } from "./Logo";
import { OpenNow } from "./OpenNow";
import { Star } from "./Star";
import { TabBar } from "./TabBar";

const menuLinks = [
  { href: "/train/#schedule", label: "Class times" },
  { href: "/boxing-classes-pretoria/", label: "Classes" },
  { href: "/kids-boxing-pretoria/", label: "Juniors" },
  { href: "/womens-boxing-pretoria/", label: "Women" },
  { href: "/private-boxing-coaching-pretoria/", label: "Private" },
  { href: "/sparring/", label: "Sparring" },
  { href: "/membership/", label: "Membership" },
  { href: "/first-session/", label: "First session" },
  { href: "/store/", label: "Store" },
  { href: "/about/", label: "About" },
  { href: "/contact/", label: "Contact" },
];

// The phone's menu sheet: the same places, grouped the way a native app's settings list is. The Train rows come from
// the layout (programmeRows), so the programmes' full copy stays on the server instead of in every page's script.
export type MenuRow = { href: string; label: string; image?: string };
const joinRows = [
  { href: "/membership/", label: "Membership and prices" },
  { href: "/first-session/", label: "Your first session" },
  { href: "/store/", label: "Store" },
];
const academyRows = [
  { href: "/about/", label: "About the academy" },
  { href: "/contact/", label: "Contact and directions" },
  { href: "/terms/", label: "Membership terms" },
  { href: "/privacy/", label: "Privacy (POPIA)" },
];

const menuHistory = sheetHistory("menuSheet");

const storeAt = nav.findIndex((n) => n.href === "/store/");
const navStore = nav[storeAt];
const navBefore = nav.slice(0, storeAt);
const navAfter = nav.slice(storeAt + 1);

export function SiteChrome({ trainRows }: { trainRows: MenuRow[] }) {
  const pathname = usePathname();
  const menuRef = useRef<HTMLDialogElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [typing, setTyping] = useState(false);
  const { count, setOpen, ready } = useCart();
  const flow = isFlow(pathname);

  const navLink = (n: (typeof nav)[number]) => (
    <Link
      key={n.href}
      href={n.href}
      aria-current={pathname === n.href || (n.href === "/store/" && pathname.startsWith("/store/")) ? "page" : undefined}
      className={n.href === "/store/" ? "nav-store" : "nav-link"}
    >
      {n.href === "/store/" ? <span className="nav-store-label">{n.label}</span> : n.label}
    </Link>
  );

  // The bag's count gives a small bump each time something goes in (not when a page loads with items already there).
  const [bumps, setBumps] = useState(0);
  const lastCount = useRef<number | null>(null);
  useEffect(() => {
    if (!ready) return;
    if (lastCount.current !== null && count > lastCount.current) setBumps((b) => b + 1);
    lastCount.current = count;
  }, [count, ready]);

  useEffect(() => {
    // Reading down the page, the chrome steps out of the way. Desktops: the header slides up on the way down and comes
    // back on the way up. Phones: the full tab bar stays nearly all the time; only a long, steady run down the page
    // tucks it into its circle, and it opens again the moment the thumb goes up, stops scrolling, or reaches the end.
    // Read at most once a frame, and only touch state when something actually changes.
    const wide = window.matchMedia("(min-width: 64rem)");
    let last = window.scrollY, from = last, dir = 0, frame = 0, idle = 0;
    let wasScrolled: boolean | null = null, wasHidden = false;
    const set = (hidden: boolean) => {
      if (hidden === wasHidden) return;
      setHidden((wasHidden = hidden));
      // Floating bars further down the page (the store's categories) step away with it.
      document.documentElement.toggleAttribute("data-chrome-hidden", hidden);
    };
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      const scrolled = y > (wide.matches ? 40 : 6);
      if (scrolled !== wasScrolled) setScrolled((wasScrolled = scrolled));
      const d = y - last;
      if (Math.abs(d) < 3) return;
      const nd = d > 0 ? 1 : -1;
      if (nd !== dir) { dir = nd; from = last; } // where this run in one direction began
      last = y;
      const end = y > document.documentElement.scrollHeight - window.innerHeight - 80;
      if (wide.matches) {
        set(dir > 0 && y > 480 && !end);
        return;
      }
      if (end || y < 140 || (dir < 0 && from - y > 24)) set(false);
      else if (dir > 0 && y - from > 360) set(true);
      clearTimeout(idle);
      idle = window.setTimeout(() => { if (!wide.matches) { set(false); from = last; } }, 1100); // a fresh run starts here
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); clearTimeout(idle); };
  }, []);

  // A phone's keyboard covers the foot of the screen: the tab bar goes while a field has focus, as it does in an app.
  useEffect(() => {
    const field = (el: Element | null) =>
      el instanceof HTMLElement && el.matches("input:not([type=checkbox],[type=radio],[type=range],[type=button],[type=submit]), textarea, select, [contenteditable=true]");
    const check = () => requestAnimationFrame(() => setTyping(field(document.activeElement)));
    document.addEventListener("focusin", check);
    document.addEventListener("focusout", check);
    return () => {
      document.removeEventListener("focusin", check);
      document.removeEventListener("focusout", check);
    };
  }, []);

  // What the foot of the screen holds, for bars that sit above the tab bar (a product's add-to-cart bar).
  useEffect(() => {
    document.documentElement.dataset.tabbar = flow || typing ? "none" : hidden ? "min" : "full";
  }, [flow, typing, hidden]);

  // A new page: the menu closes inside the page change itself (a layout effect runs before the new page is drawn),
  // so the sheet drops away as the page arrives instead of vanishing at the tap.
  useLayoutEffect(() => {
    const d = menuRef.current;
    if (d?.open) d.close();
  }, [pathname]);

  // Remember the page before this one, for browsers without the Navigation API (see canGoBack).
  // On the first page of a visit that is the referring page, when it is this site.
  const prevPath = useRef<string | null>(null);
  useEffect(() => {
    let from = prevPath.current;
    if (from === null) {
      try {
        const r = new URL(document.referrer);
        from = r.origin === location.origin ? r.pathname : "";
      } catch {
        from = "";
      }
    }
    try { sessionStorage.setItem(FROM_KEY, from); } catch {}
    prevPath.current = pathname;
  }, [pathname]);

  // The phone's bar: a back button below the first screen of each tab, the page's own title once its heading has
  // scrolled up under the bar (as an app's large title collapses into the bar), and the Apply button, which steps
  // aside while the page's own apply button is on screen.
  const [bar, setBar] = useState<{ path: string; title: string; shown: boolean; cta: boolean }>({ path: "", title: "", shown: false, cta: false });
  useEffect(() => {
    let io: IntersectionObserver | undefined;
    let ctaIo: IntersectionObserver | undefined;
    const frame = requestAnimationFrame(() => {
      const h1 = pathname === "/" ? null : document.querySelector<HTMLElement>("main h1");
      const title = titleFor(pathname) ?? h1?.textContent?.trim() ?? "";
      setBar({ path: pathname, title, shown: false, cta: false });
      if (h1) {
        io = new IntersectionObserver(
          ([e]) => setBar((b) => ({ ...b, shown: !e.isIntersecting && e.boundingClientRect.top < 120 })),
          { rootMargin: "-60px 0px 0px 0px" },
        );
        io.observe(h1);
      }
      const ctas = document.querySelectorAll("[data-apply-cta]");
      if (ctas.length) {
        const seen = new Set<Element>();
        ctaIo = new IntersectionObserver((entries) => {
          for (const e of entries) {
            if (e.isIntersecting) seen.add(e.target);
            else seen.delete(e.target);
          }
          setBar((b) => ({ ...b, cta: seen.size > 0 }));
        });
        ctas.forEach((c) => ctaIo!.observe(c));
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      io?.disconnect();
      ctaIo?.disconnect();
    };
  }, [pathname]);
  const current = bar.path === pathname;
  // Known from the address alone, so the button is there from the first frame of the new page.
  const back = !isRootScreen(pathname);
  const title = current ? bar.title : titleFor(pathname) ?? "";

  // From the tab bar on a phone, the sheet grows out of the Menu button itself (iOS 26: the control becomes the
  // overlay): its shape opens from the button's pill to the full sheet, and the rows rise in just behind.
  const openMenu = (from?: HTMLElement) => {
    const d = menuRef.current;
    if (!d || d.open) return;
    const grow =
      !!from &&
      typeof d.animate === "function" &&
      window.matchMedia("(max-width: 63.99rem)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (grow) d.dataset.grow = "";
    d.showModal();
    menuHistory.push();
    if (!grow || !from) return;
    const b = from.getBoundingClientRect();
    const r = d.getBoundingClientRect();
    const start = `inset(${b.top - r.top}px ${r.right - b.right}px ${r.bottom - b.bottom}px ${b.left - r.left}px round ${b.height / 2}px)`;
    const shape = d.animate(
      [{ clipPath: start, opacity: 0.5 }, { clipPath: "inset(0px 0px 0px 0px round 28px 28px 0px 0px)", opacity: 1 }],
      { duration: 480, easing: "cubic-bezier(0.32, 0.72, 0, 1)" },
    );
    d.querySelector(".menu-phone")?.animate(
      [{ opacity: 0, translate: "0 18px" }, { opacity: 1, translate: "0 0" }],
      { duration: 380, delay: 110, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
    );
    // The grown look stays until the sheet closes (taking it off sooner would restart the usual rise).
    d.addEventListener("close", () => delete d.dataset.grow, { once: true });
    shape.finished.catch(() => {});
  };
  // Closing by hand takes back the menu's history step; the Back that follows plays the exit.
  const dismissMenu = useCallback(() => {
    if (menuHistory.current()) history.back();
    else closeSheet(menuRef.current);
  }, []);
  useEffect(() => {
    const onPop = () => {
      const d = menuRef.current;
      if (d?.open && !history.state?.menuSheet) closeSheet(d);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  useSheetDrag(menuRef, dismissMenu);

  const goBack = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (canGoBack()) {
      e.preventDefault();
      stepBack();
    }
  };

  // The rail's star returns to the top of the page. Smooth scrolling (SmoothScroll.tsx) takes the request when
  // it is running; otherwise the browser scrolls, instantly for visitors who prefer reduced motion.
  const toTop = () => {
    const handled = !window.dispatchEvent(new Event("scroll-to-top", { cancelable: true }));
    if (handled) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-4 z-[200] -translate-y-24 rounded-full bg-gold px-5 py-3 font-semibold text-ink focus:translate-y-0"
      >
        Skip to content
      </a>

      {/* Side rail, desktop only */}
      <aside className="site-rail fixed inset-y-0 left-0 z-50 hidden w-[76px] flex-col items-center justify-between border-r border-line bg-ink pb-7 lg:flex">
        <div className="flex w-full flex-col items-center">
          <button
            type="button"
            onClick={toTop}
            aria-label="Back to top"
            title="Back to top"
            className="group/star grid h-[4.5rem] w-full place-items-center text-gold"
          >
            <Star className="h-7 w-7 transition-transform duration-700 group-hover/star:rotate-[72deg]" />
          </button>
          {/* Desktop back: on every page but home, always in the same place under the star, so the logo never moves.
              It steps back through the history when there is a page of ours behind; landed here directly, it opens the
              page above this one. */}
          {pathname !== "/" && (
            <Link
              key={pathname}
              href={parentOf(pathname)}
              onClick={goBack}
              data-nav="back"
              className="rail-back"
              aria-label="Back"
              title="Back"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={2.2} aria-hidden />
            </Link>
          )}
        </div>
        <button
          type="button"
          onClick={() => openMenu()}
          className="group flex flex-col items-center gap-4 text-bone"
          aria-haspopup="dialog"
        >
          <Menu className="h-5 w-5 transition-colors group-hover:text-gold" aria-hidden />
          <span className="text-sm font-medium [writing-mode:vertical-rl] rotate-180 tracking-wide">Menu</span>
        </button>
        <p className="text-xs text-mute [writing-mode:vertical-rl] rotate-180 tracking-wide">
          {site.locality}, {site.city}
        </p>
      </aside>

      {/* Top bar */}
      <header
        data-scrolled={scrolled}
        data-hidden={hidden}
        className="site-header group/header fixed inset-x-0 top-0 z-40 isolate lg:data-[scrolled=true]:border-b lg:data-[scrolled=true]:border-line lg:data-[scrolled=true]:bg-ink/[0.96]"
      >
        {/* A soft dark scrim keeps the bar legible over any photograph before it turns solid. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-ink/85 via-ink/45 to-transparent transition-opacity duration-500 group-data-[scrolled=true]/header:opacity-0"
        />
        {/* Phones: once the page moves under the bar, it blurs and darkens into it (no hard edge, no solid band). */}
        <span aria-hidden className="bar-edge lg:hidden" />
        <div className="shell bar-row relative flex items-center justify-between gap-3 lg:gap-6">
          <div className="flex min-w-0 items-center">
            {back && (
              <Link
                href={parentOf(pathname)}
                onClick={goBack}
                data-nav="back"
                className="bar-back glass-button lg:hidden"
                aria-label="Back"
              >
                <ChevronLeft className="h-[1.35rem] w-[1.35rem]" strokeWidth={2.2} aria-hidden />
              </Link>
            )}
            {/* A plain link on purpose: a full page load, so the logo always lands on a fresh home page. */}
            <a href={asset("/")} className={`${back ? "hidden lg:flex" : "flex"} shrink-0 items-center`} aria-label="All Saints Boxing, home">
              <LogoHeader id="logo-header" />
            </a>
          </div>

          {/* Phones: the page's title, centred, once its own heading has gone up under the bar. Only below a tab's
              first screen, where the back button stands in for the logo: on a first screen the logo keeps the bar (the
              title would run into it) and the lit tab already says where you are. */}
          <p className="bar-title lg:hidden" data-shown={back && current && bar.shown} aria-hidden={!(back && current && bar.shown)}>
            {title}
          </p>

          {/* From 1280px Store sits dead centre of the page beside the rail (not of the window), and the links either
              side of it get equal columns, so the bar reads as balanced from logo to button. Store gets a gold outline. */}
          <nav aria-label="Main" className="desk-nav">
            <div className="desk-nav-side">{navBefore.map(navLink)}</div>
            {navLink(navStore)}
            <div className="desk-nav-side">{navAfter.map(navLink)}</div>
          </nav>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="relative hidden h-11 w-11 place-items-center rounded-full text-bone transition-colors hover:bg-white/5 lg:grid"
              aria-label={`Open cart, ${ready ? count : 0} items`}
            >
              <ShoppingBag className="h-5 w-5" aria-hidden />
              {ready && count > 0 && (
                <span key={bumps} className={`tnum absolute right-1 top-1 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-gold px-1 text-[0.7rem] font-bold text-ink ${bumps ? "bag-bump" : ""}`}>
                  {count}
                </span>
              )}
            </button>
            {/* Phones: the cart, where shopping apps keep it, beside the account (Apply lives in the tab bar). */}
            {!flow && (
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="bar-account relative lg:hidden"
                aria-label={`Open cart, ${ready ? count : 0} items`}
              >
                <ShoppingBag className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.9} aria-hidden />
                {ready && count > 0 && (
                  <span key={bumps} className={`bar-badge tnum ${bumps ? "bag-bump" : ""}`}>{count}</span>
                )}
              </button>
            )}
            {!flow && (
              <Link
                href="/apply/"
                className="bar-apply btn btn-primary hidden lg:inline-flex"
                data-cta-visible={current && bar.cta}
              >
                <span className="xl:hidden">Apply</span>
                <span className="hidden xl:inline">Apply to train</span>
              </Link>
            )}
            {/* The account corner, where apps keep it. Sign-in itself is a placeholder until member accounts exist. */}
            <Link
              href="/account/"
              className="bar-account"
              aria-label="Sign in"
              aria-current={pathname === "/account/" ? "page" : undefined}
            >
              <UserRound className="h-[1.15rem] w-[1.15rem] lg:h-5 lg:w-5" strokeWidth={1.9} aria-hidden />
            </Link>
          </div>
        </div>
        <span className="scroll-progress absolute inset-x-0 bottom-0 h-px bg-gold/80" aria-hidden />
      </header>

      <TabBar min={hidden} hidden={flow || typing} onExpand={() => { setHidden(false); document.documentElement.removeAttribute("data-chrome-hidden"); }} onMenu={openMenu} />

      {/* The menu: full screen with giant words on a desktop, a sheet of grouped rows on a phone. */}
      <dialog
        ref={menuRef}
        className="menu"
        aria-label="Menu"
        data-lenis-prevent
        onCancel={(e) => {
          e.preventDefault();
          dismissMenu();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dismissMenu();
        }}
        onClickCapture={(e) => {
          // A link to the page that's already open (or a place on it) changes no page, so close the menu here.
          const a = (e.target as Element).closest("a[href]");
          if (a instanceof HTMLAnchorElement && new URL(a.href).pathname === location.pathname) closeSheet(menuRef.current);
        }}
      >
        <div className="hidden h-full flex-col overflow-y-auto lg:flex">
          <div className="shell flex h-[4.5rem] shrink-0 items-center justify-between">
            <LogoHeader id="logo-menu" />
            <button
              type="button"
              onClick={dismissMenu}
              className="grid h-11 w-11 place-items-center rounded-full text-bone hover:bg-white/5"
              aria-label="Close menu"
            >
              <X className="h-6 w-6" aria-hidden />
            </button>
          </div>
          <div className="shell grid flex-1 gap-12 pb-10 pt-6 lg:grid-cols-[1fr_20rem] lg:items-end">
            <nav aria-label="Menu">
              <ul className="grid gap-0">
                {menuLinks.map((l, i) => (
                  <li key={l.href} className="overflow-hidden">
                    <Link
                      href={l.href}
                      replace
                      style={{ "--i": i } as React.CSSProperties}
                      className="menu-link wipe display inline-block text-[clamp(2.4rem,min(9vh,13vw),6.5rem)] leading-[0.92] text-bone"
                    >
                      {l.label}
                      <span aria-hidden className="ledger-fill">{l.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="grid gap-6 text-bone/80">
              <p>
                Open {site.hours.open}–{site.hours.close} every day.
                <br />
                Runs at {site.runs.time}. Sparring {site.sparring.toLowerCase()}.
              </p>
              <Link href="/apply/" replace className="btn btn-primary justify-self-start">
                Apply to train
              </Link>
            </div>
          </div>
        </div>

        {/* Phones */}
        <div className="menu-phone flex h-full flex-col lg:hidden">
          <div data-sheet-handle className="sheet-head">
            <span className="sheet-grabber" aria-hidden />
            <h2 className="text-[1.35rem] font-bold leading-none">Menu</h2>
            <button type="button" onClick={dismissMenu} className="glass-button h-9 w-9" aria-label="Close menu">
              <X className="h-[1.1rem] w-[1.1rem]" strokeWidth={2.2} aria-hidden />
            </button>
          </div>
          <div data-sheet-scroll className="sheet-body grid content-start gap-7">
            <div className="rounded-2xl bg-white/[0.045] px-4 py-3.5">
              <OpenNow />
              <p className="small mt-1 text-mute">
                Classes every hour, {site.hours.open} to {site.hours.close}. Runs at {site.runs.time}.
              </p>
            </div>
            <MenuGroup title="Train" rows={trainRows} />
            <MenuGroup title="Join" rows={joinRows} />
            <MenuGroup title="The academy" rows={academyRows} />
            <Link href="/apply/" replace className="btn btn-primary w-full">
              Apply to train
            </Link>
          </div>
        </div>
      </dialog>
    </>
  );
}

/** One group of rows in the phone's menu: a rounded card with hairlines between rows, like a native settings list. */
function MenuGroup({ title, rows }: { title: string; rows: MenuRow[] }) {
  return (
    <section className="grid gap-2" aria-label={title}>
      <h3 className="px-1 text-[0.95rem] font-semibold text-mute">{title}</h3>
      <ul className="list-group">
        {rows.map((r) => (
          <li key={r.href + r.label}>
            <Link href={r.href} replace className="list-row">
              {r.image && (
                <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-steel">
                  <Img name={r.image} alt="" sizes="40px" className="grade" />
                </span>
              )}
              <span className="min-w-0 flex-1 truncate">{r.label}</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-bone/35" strokeWidth={2.2} aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
