"use client";

import Link from "next/link";
import { ArrowDown, ArrowUpRight, Clock3 } from "lucide-react";
import { plans, site } from "@/data/site";
import { zar } from "@/lib/format";
import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { cutSet, cutSrc, imgColor, imgSet, imgSrc } from "@/lib/img";
import { ThemeSound } from "./ThemeSound";

// One scene, one line. The photo is mirrored so the jab reaches back across the words.
const PHOTO = "sil-red-punch";
const POS: [string, string] = ["57% 40%", "62% 45%"]; // object-position before mirroring: phone, desktop (wide desktops use the fixed stage in globals.css)

/**
 * Opening stage. A black canvas: the red light burns in from the right and dissolves into the black,
 * so the words on the left always sit on dark ground. The boxer's cut-out stands in front of the words.
 * The stage stays put while the page slides up over it.
 */
export function HeroStage() {
  const [covered, setCovered] = useState(false);
  const stage = useRef<HTMLElement>(null);
  const frame = useRef(0);
  const motion = useRef<MediaQueryList | null>(null);

  const resetDepth = () => {
    cancelAnimationFrame(frame.current);
    stage.current?.style.removeProperty("--mx");
    stage.current?.style.removeProperty("--my");
  };

  useEffect(() => {
    const preference = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    motion.current = preference;
    preference.addEventListener("change", resetDepth);
    // Once the page fully covers the stage it stops painting. Checked at most once a frame.
    let f = 0;
    let height = 0;
    const read = () => { f = 0; setCovered(window.scrollY > height); };
    const measure = () => {
      height = stage.current?.offsetHeight ?? window.innerHeight;
      read();
    };
    const onScroll = () => { if (!f) f = requestAnimationFrame(read); };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      preference.removeEventListener("change", resetDepth);
      window.removeEventListener("resize", measure);
      cancelAnimationFrame(frame.current);
      cancelAnimationFrame(f);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !motion.current?.matches || covered) return;
    cancelAnimationFrame(frame.current);
    const { clientX, clientY } = e;
    frame.current = requestAnimationFrame(() => {
      const el = stage.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", ((clientX - r.left) / r.width - 0.5).toFixed(3));
      el.style.setProperty("--my", ((clientY - r.top) / r.height - 0.5).toFixed(3));
    });
  };

  // Object-fit covers a tall box on phones. Size both layers to the same painted width.
  const sizes = "(min-width: 64rem) and (min-aspect-ratio: 5/4) min(177svh, 118vw), (min-width: 64rem) 100vw, max(100vw, 80svh)";
  // Both layers are part of the first view, so both are fetched early, the photo first. AVIF where it can be shown.
  preload(imgSrc(PHOTO).replace(".webp", ".avif"), { as: "image", type: "image/avif", imageSrcSet: imgSet(PHOTO, "avif"), imageSizes: sizes, fetchPriority: "high" });
  preload(cutSrc(PHOTO).replace(".webp", ".avif"), { as: "image", type: "image/avif", imageSrcSet: cutSet(PHOTO, "avif"), imageSizes: sizes });

  const layer = (kind: "photo" | "cut") => (
    <div className={`hero-media hero-depth ${kind === "cut" ? "hero-cut z-[3]" : "z-[1]"}`} aria-hidden>
      <div className="absolute inset-0 -scale-x-100">
        <picture>
          <source type="image/avif" srcSet={kind === "photo" ? imgSet(PHOTO, "avif") : cutSet(PHOTO, "avif")} sizes={sizes} />
          <img
            src={kind === "photo" ? imgSrc(PHOTO) : cutSrc(PHOTO)}
            srcSet={kind === "photo" ? imgSet(PHOTO) : cutSet(PHOTO)}
            sizes={sizes}
            alt=""
            fetchPriority={kind === "photo" ? "high" : undefined}
            decoding="async"
            className={`hero-img absolute inset-0 h-full w-full object-cover ${kind === "photo" ? "hero-photo" : ""}`}
            style={{ "--pos-m": POS[0], "--pos-d": POS[1], ...(kind === "photo" && { backgroundColor: imgColor(PHOTO) }) } as React.CSSProperties}
          />
        </picture>
      </div>
    </div>
  );

  return (
    <section
      ref={stage}
      onPointerMove={onPointerMove}
      onPointerLeave={resetDepth}
      onPointerCancel={resetDepth}
      data-covered={covered}
      className="hero-stage top-0 isolate h-svh overflow-hidden bg-ink"
      aria-label="All Saints Boxing"
    >
      <div className="hero-dim absolute inset-0">
        {layer("photo")}
        {layer("cut")}
        {/* Keeps the top edge dark for the navigation. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-40 bg-gradient-to-b from-ink/80 to-transparent" />

        <div className="shell hero-content relative grid h-full content-end pb-[calc(var(--dock)+0.5rem)] pt-28 lg:gap-10 lg:pb-[max(4rem,10vh)]">
          {/* The headline twice: filled behind the boxer's cut-out, and as an outline in front of it,
              so wherever the glove passes over a letter the letter still reads, traced in its own colour. */}
          <div className="hero-head grid" aria-hidden>
            {(["fill", "trace"] as const).map((kind) => (
              <p
                key={kind}
                className={`hero-depth-words relative col-start-1 row-start-1 grid ${kind === "fill" ? "hero-fill z-[2]" : "hero-trace pointer-events-none z-[4]"}`}
              >
                <span className="hero-words grid">
                  {["Pure", "boxing"].map((w, j) => (
                    <span
                      key={w}
                      className={`hero-line display block whitespace-nowrap leading-[0.86] ${j === 1 ? "hero-line-gold" : "text-bone"} ${j === 1 && kind === "fill" ? "gold-text" : ""}`}
                      style={{ "--j": j } as React.CSSProperties}
                    >
                      {w}
                    </span>
                  ))}
                </span>
              </p>
            ))}
          </div>

          <div className="hero-copy z-[4] grid max-w-lg">
            <div className="fade-late">
              <h1 className="hero-byline">
                <span>{site.name}</span>{" "}
                <span>{site.locality}, {site.city} East</span>
              </h1>
              <div className="hero-info">
                <a href="#schedule" aria-label={`Class timetable, open daily ${site.hours.open} to ${site.hours.close}`}>
                  <Clock3 aria-hidden /> Daily {site.hours.open}–{site.hours.close} <ArrowDown aria-hidden />
                </a>
                <Link href="/membership/" aria-label={`Membership prices from ${zar(plans[0].price)} a month`}>
                  From {zar(plans[0].price)}/month <ArrowUpRight aria-hidden />
                </Link>
              </div>
            </div>
            {/* The buttons and the player share one width: the player runs exactly as far as the buttons' row. */}
            <div className="hero-actions grid">
              <div className="hero-buttons fade-late">
                <Link href="/apply/" className="btn btn-primary" data-apply-cta>Apply to train <ArrowUpRight aria-hidden className="cta-arrow" /></Link>
                <Link href="/first-session/" className="btn btn-line">First session</Link>
              </div>
              <ThemeSound className="fade-late [animation-delay:0.38s]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
