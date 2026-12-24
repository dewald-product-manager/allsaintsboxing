import Link from "next/link";
import { artFor, artSet, artSrc, designById, type GarmentId } from "@/data/apparel";
import type { StoreItem } from "@/data/store";
import { hasImg } from "@/lib/img";
import { Img } from "../Img";
import { ProductThumb } from "../ProductImage";
import { ApparelMock } from "../ApparelMock";
import { Star } from "../Star";
import { Carousel } from "./Carousel";
import { ItemCard } from "./ItemCard";

type Props = {
  id: string;
  title: string;
  line: string;
  href: string;
  cta: string;
  /** The banner photograph's name (banner-gear...). Until it exists, the banner is a collage of the first items. */
  image: string;
  /** A colour from the artwork, or the theme's own light, glowing behind the stand-in. */
  tone?: string;
  /** A kit theme's kinds (gloves, mitts, wraps...). Until its photograph exists they roll past in type. */
  words?: string[];
  items: StoreItem[];
  /** What the stand-in collage shows, if not the first of `items`. Apparel designs show as a wall of posters. */
  collage?: StoreItem[];
  garment?: GarmentId;
  /** The page's own banner: its title is the page's heading. */
  lead?: boolean;
};

/**
 * A theme or range: a wide banner that opens it (the whole banner is the link), then a row of its top items to slide
 * through. The words sit on solid dark ground on the left (the photographs are made with that side empty).
 */
export function ThemeBanner({ id, title, line, href, cta, image, tone, words, items, collage, garment, lead }: Props) {
  const H = lead ? "h1" : "h2";
  const photo = hasImg(image);
  // A range is a name and keeps its capitals (Corner Culture); a kind of kit reads in lower case (top gloves).
  const named = /\s/.test(title) ? title : title.toLowerCase();
  return (
    // Further down the page, skipped until it nears the screen: no layers, motion or decoding for banners out of sight.
    <section className={`shell py-8 lg:py-12 ${lead ? "" : "cv-auto"}`} aria-labelledby={id}>
      <Link href={href} className="banner group relative block aspect-square overflow-hidden bg-coal outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:aspect-[2/1] lg:aspect-[3/1]">
        {photo ? (
          <Img name={image} alt="" sizes="(min-width: 80rem) 1300px, 100vw" className="banner-img grade" position="70% 50%" priority={lead} />
        ) : words?.length ? (
          <TypeReel words={words} tone={tone} lead={lead} />
        ) : (
          <Collage items={collage ?? items} tone={tone} garment={garment} />
        )}
        {/* Darkens a photograph (or the product stand-ins) under the words. The type reel and the poster wall stand clear of
            the words on dark ground already, and a layer over them would have to be composited above their motion. */}
        {(photo || !(words?.length || (collage ?? items).every((i) => i.kind === "design"))) && (
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 via-35% to-transparent to-65% sm:bg-gradient-to-r sm:from-ink sm:via-ink/80 sm:via-30% sm:to-transparent sm:to-60%" aria-hidden />
        )}
        <div className="absolute inset-x-0 bottom-0 grid max-w-xl content-end justify-items-start gap-2 p-5 sm:inset-y-0 sm:max-w-[47%] sm:p-8 lg:gap-3 lg:p-12 xl:max-w-xl">
          <H id={id} className="display text-[clamp(2.4rem,6.5vw,5.5rem)] leading-[0.86]">
            {title}
          </H>
          <p className="max-w-sm text-[0.95rem] text-bone/80 lg:text-base">{line}</p>
          <span className="btn btn-primary mt-2 px-5 py-2.5 text-[0.95rem] lg:mt-3">{cta}</span>
        </div>
      </Link>
      {items.length > 0 && (
        <div className="mt-6 lg:mt-8">
          <p className="mb-5 flex min-h-11 items-end text-[0.95rem] text-bone/70 lg:mb-6">
            Top {named} · <Link href={href} className="link ml-1.5 text-bone">See all</Link>
          </p>
          <Carousel label={`Top ${named}`}>
            {items.map((it) => (
              <ItemCard key={it.key} item={it} garment={garment} sizes="(min-width: 80rem) 18vw, (min-width: 64rem) 23vw, (min-width: 40rem) 31vw, 44vw" />
            ))}
          </Carousel>
        </div>
      )}
    </section>
  );
}

// Where the collage's three pieces stand: right of the words on a wide banner, above them on a phone.
// Stepped like a window display: the nearest piece largest and lowest, each further one smaller and set back.
const SPOTS = [
  "right-[6%] top-[6%] w-[31%] sm:top-auto sm:bottom-[9%] sm:right-[5%] sm:w-[23%] lg:w-[17%]",
  "right-[40%] top-[11%] w-[25%] sm:top-auto sm:bottom-[15%] sm:right-[30%] sm:w-[18.5%] lg:right-[24%] lg:w-[13.5%]",
  "right-[68%] top-[16%] w-[19%] sm:top-auto sm:bottom-[21%] sm:right-[50.5%] sm:w-[14%] lg:right-[39.5%] lg:w-[10.5%]",
];

/** Until a banner's photograph exists: its first three items, set like a window display on the studio ground. */
function Collage({ items, tone, garment }: { items: StoreItem[]; tone?: string; garment?: GarmentId }) {
  if (items.length && items.every((i) => i.kind === "design")) return <PosterWall items={items.slice(0, 5)} tone={tone} />;
  const three = items.slice(0, 3);
  return (
    <div className="studio absolute inset-0" aria-hidden>
      <div
        className="absolute inset-0"
        style={{ background: `radial-gradient(55% 80% at 72% 40%, ${tone ? `${tone}38` : "rgb(201 164 92 / 0.12)"}, transparent 70%)` }}
      />
      {three.map((it, i) => {
        return (
          <div key={it.key} className={`banner-piece studio absolute aspect-[4/5] overflow-hidden shadow-[0_30px_60px_-20px_rgb(0_0_0/0.9)] ${SPOTS[i]}`} style={{ "--i": i } as React.CSSProperties}>
            {it.kind === "product" ? (
              <ProductThumb product={it.product} sizes="(min-width: 64rem) 14vw, 34vw" />
            ) : (
              <ApparelMock design={it.design} look={{ fit: it.fit, garment: garment ?? "tee" }} sizes="(min-width: 64rem) 14vw, 34vw" />
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Until a kit theme's photograph exists: its kinds in type, rolling past a gold band as the banner crosses the screen.
 * The word in the band is in the logo's gold, the ones above and below in outline, fading out; a red star marks the band.
 * Two identical stacks move together (outline under a mask with the band cut out, gold inside the band), so a word
 * turns gold exactly as it crosses the band's edge. Scroll-driven and compositor-only: the stacks move, nothing is
 * redrawn. Decorative (the banner's own words say the same), so hidden from screen readers; with reduced motion, or
 * without scroll-driven animations, it rests on the first kind.
 */
function TypeReel({ words, tone, lead }: { words: string[]; tone?: string; lead?: boolean }) {
  // Three times over, so the band always has a word above and below it.
  const list = [...words, ...words, ...words];
  const longest = Math.max(...words.map((w) => w.length));
  const stack = (gold: boolean) => (
    <span className="reel-stack">
      {list.map((w, i) => (
        <span key={i} className={gold ? "reel-word gold-text" : "reel-word"}>
          {w}
        </span>
      ))}
    </span>
  );
  return (
    <div className="studio absolute inset-0" aria-hidden>
      <div className="reel-glow absolute inset-0" style={{ "--tone": tone ?? "#c9a45c" } as React.CSSProperties} />
      <div className="reel display" data-stops={words.length} data-lead={lead ? "" : undefined} style={{ "--n": words.length, "--len": longest } as React.CSSProperties}>
        <div className="reel-lines">{stack(false)}</div>
        <div className="reel-band">
          <Star className="reel-star" />
          {stack(true)}
        </div>
      </div>
    </div>
  );
}

/**
 * A range's designs as its torn-paper posters, fanned like a hand of cards: the middle one in front and largest, each
 * further one turned a little more, set a little lower and a little smaller. On a mouse the fan opens as the banner is
 * pointed at. The artwork's own ragged edge carries the shadow (drop-shadow follows the cut, not the box).
 */
function PosterWall({ items, tone }: { items: StoreItem[]; tone?: string }) {
  const mid = (items.length - 1) / 2;
  const sizes = "(min-width: 64rem) 16vw, (min-width: 40rem) 19vw, 27vw";
  return (
    <div className="studio absolute inset-0" aria-hidden>
      <div className="poster-glow absolute inset-0" style={{ "--tone": tone ?? "#c9a45c" } as React.CSSProperties} />
      <div className="poster-wall">
        {items.map((it, i) => {
          const d = it.kind === "design" ? designById(it.design) : undefined;
          const a = d && artFor(d);
          if (!a) return null;
          const k = i - mid;
          return (
            <picture key={it.key} className="poster" style={{ "--k": k, "--k2": k * k, "--a": Math.abs(k), "--i": i } as React.CSSProperties}>
              <source type="image/avif" srcSet={artSet(a, "avif")} sizes={sizes} />
              <img src={artSrc(a, 480, "webp")} srcSet={artSet(a, "webp")} sizes={sizes} alt="" loading="lazy" decoding="async" />
            </picture>
          );
        })}
      </div>
    </div>
  );
}
