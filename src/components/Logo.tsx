/**
 * The All Saints Boxing logo, exactly as supplied by the academy (vector, brand-source/).
 * scripts/process-logo.mjs crops the transparent vector into public/brand/:
 *   logo-full.svg  – the complete stacked logo (rendered to logo-full-{480,720,960}.{avif,webp} for the footer)
 *   logo-mark.svg  – the star, A, S and glove (not used in the header)
 *   logo-word.svg  – "ALL SAINTS / BOXING" (header and menu, on its own)
 * The textured gold version is kept as logo-full-textured-*.webp.
 *
 * `id` is no longer needed (each SVG is its own document) and is accepted for compatibility.
 */

import { asset } from "@/lib/base";

type Props = { id?: string; className?: string };

/** The star mark on its own. */
export function LogoMark({ className = "" }: Props) {
  return (
    <img
      src={asset("/brand/logo-mark.svg")}
      width={560}
      height={462}
      alt=""
      decoding="async"
      className={`h-auto w-auto ${className}`}
    />
  );
}

/** Header and menu: the wordmark on its own. */
export function LogoHeader({ className = "" }: Props) {
  return (
    <span
      className={`logo-glow inline-flex w-max items-center [--glow-inset:-90%_-18%] ${className}`}
      role="img"
      aria-label="All Saints Boxing"
    >
      <img
        src={asset("/brand/logo-word.svg")}
        width={960}
        height={187}
        alt=""
        fetchPriority="high"
        className="h-[2.2rem] w-auto sm:h-[2.6rem] lg:h-[2.3rem] xl:h-[2.6rem]"
      />
    </span>
  );
}

/** The full stacked logo (footer). The vector carries its gold and chrome as heavy gradients (about 90 KB even
 *  compressed), so the footer shows it pre-rendered at 1.5x, 2.25x and 3x its display width: AVIF (20–40 KB), WebP fallback. */
export function LogoFull({ className = "" }: Props) {
  const set = (ext: string) => [480, 720, 960].map((w) => `${asset(`/brand/logo-full-${w}.${ext}`)} ${w}w`).join(", ");
  const sizes = "(min-width: 83.5rem) 20rem, (min-width: 62.5rem) 24vw, 15rem";
  return (
    <span className={`logo-glow inline-block w-max ${className}`}>
      <picture>
        <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
        <img
          src={asset("/brand/logo-full-720.webp")}
          srcSet={set("webp")}
          sizes={sizes}
          width={960}
          height={637}
          alt="All Saints Boxing"
          loading="lazy"
          decoding="async"
          className="block h-auto w-[clamp(15rem,24vw,20rem)]"
        />
      </picture>
    </span>
  );
}
