import Link from "next/link";
import { designsIn } from "@/data/apparel";
import { Star } from "../Star";

// The three rows' starting offsets (a share of each row's own width), so the titles don't all start at the left edge,
// and how far each drifts over the first stretch of scrolling (in its own type size, so every screen sees the same
// motion): the gold row furthest, as if nearest.
const OFFSETS = ["-2%", "-11%", "-6%"];
const DRIFT = ["1.7em", "2.3em", "1.2em"];

/**
 * The store's opening, in type: the fifteen Corner Culture titles in three rows (outline, gold, outline) that drift
 * apart as the page scrolls, over the word STORE and the copy on solid black. It stays type until the photographs for
 * every range exist (store-hero in docs/store-assets.md). The drift is a scroll timeline on the compositor: it only
 * moves while the page does, and never waits on the main thread.
 */
export function StoreHero({ children }: { children?: React.ReactNode }) {
  const titles = designsIn("corner-culture").map((d) => d.name);
  const rows = [titles.slice(0, 5), titles.slice(5, 10), titles.slice(10)].filter((r) => r.length);
  return (
    <section className="store-hero relative isolate" aria-labelledby="store-title">
      <div className="store-rows grid gap-[0.06em] pt-24 text-[clamp(3.1rem,9.6vw,9.75rem)] lg:pt-28" aria-hidden>
        {rows.map((row, i) => (
          <p
            key={i}
            className={`store-row display ${i % 2 ? "store-row-gold" : "store-row-line"}`}
            style={{ "--x0": OFFSETS[i] ?? "0%", "--d": DRIFT[i] ?? "1.5em", "--i": i } as React.CSSProperties}
          >
            {[...row, ...row].map((t, k) => (
              <span key={k} className="store-row-item">
                <span className={i % 2 ? "gold-text" : undefined}>{t}</span>
                <Star className="store-row-star" />
              </span>
            ))}
          </p>
        ))}
      </div>
      <div className="shell grid gap-6 pb-8 pt-9 lg:grid-cols-[auto_minmax(0,27rem)] lg:items-end lg:justify-between lg:gap-x-16 lg:pb-12 lg:pt-14">
        <h1 id="store-title" className="store-word display" style={{ "--n": 5 } as React.CSSProperties}>
          <span className="line">
            <span>Store</span>
          </span>
        </h1>
        <div className="fade-late grid justify-items-start gap-5 lg:pb-[0.35rem]">
          <p className="text-bone/80 lg:text-[1.05rem]">
            Gloves, guards and nutrition chosen by the coaches. And round one of All Saints apparel: Corner Culture, fifteen
            designs for men and women. More rounds to come.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/store/apparel/" className="btn btn-primary">
              See Corner Culture
            </Link>
            <Link href="/store/gear/" className="btn btn-line">
              Shop gear
            </Link>
          </div>
        </div>
        {children && (
          <div className="fade-late border-t border-gold/35 pt-4 lg:col-span-2">
            <div className="lg:max-w-2xl">{children}</div>
          </div>
        )}
      </div>
    </section>
  );
}
