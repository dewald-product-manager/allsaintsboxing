// Every photo is pre-sized by scripts/optimize-images.mjs (it runs before each build) into AVIF and WebP at up to
// five widths: xs 480, sm 900, md 1400, lg 2000, xl 2800. src/data/images.json records which exist, each photo's
// placeholder colour, and a content hash. The hash goes on every URL, so public/_headers can let browsers keep the
// files for a year and a replaced photo still shows at once.
import manifest from "@/data/images.json";
import { BASE } from "./base";

type Widths = Partial<Record<Size, number>>;
type Entry = { w: Widths; r: number; c: string; v: string; cut?: { w: Widths; v: string } };
export type Size = "xs" | "sm" | "md" | "lg" | "xl";

const photos = manifest as Record<string, Entry>;
const entry = (name: string) => photos[name] as Entry | undefined;

const url = (name: string, size: string, ext: "webp" | "avif", v?: string) =>
  `${BASE}/images/${name}-${size}.${ext}${v ? `?v=${v}` : ""}`;

/** The largest size at or below the one asked for (a photo may not have every size). */
function pick(w: Widths, want: Size): Size {
  const order: Size[] = ["xs", "sm", "md", "lg", "xl"];
  for (let i = order.indexOf(want); i >= 0; i--) if (w[order[i]]) return order[i];
  return (Object.keys(w)[0] as Size) ?? want;
}

/** One URL, for places that need a single file (Open Graph, structured data). WebP, which every scraper reads. */
export function imgSrc(name: string, size: Size = "lg") {
  const e = entry(name);
  if (!e) return `${BASE}/images/${name}-${size}.webp`;
  return url(name, pick(e.w, size), "webp", e.v);
}

/** A srcset of every size of a photo in one format. */
export function imgSet(name: string, ext: "webp" | "avif" = "webp") {
  const e = entry(name);
  if (!e) return `/images/${name}-sm.${ext} 900w, /images/${name}-lg.${ext} 2000w`;
  return Object.entries(e.w)
    .map(([k, w]) => `${url(name, k, ext, e.v)} ${w}w`)
    .join(", ");
}

/** The transparent cut-out of a photo (sil-red-*), at every size it has. */
export function cutSet(name: string, ext: "webp" | "avif" = "webp") {
  const c = entry(name)?.cut;
  if (!c) return "";
  return Object.entries(c.w)
    .map(([k, w]) => `${url(`${name}-cut`, k, ext, c.v)} ${w}w`)
    .join(", ");
}
export function cutSrc(name: string) {
  const c = entry(name)?.cut;
  if (!c) return `/images/${name}-cut.webp`;
  return url(`${name}-cut`, pick(c.w, "md"), "webp", c.v);
}

/** The colour a photo shows while it loads: its own average, darkened to sit on the site's black. */
export const imgColor = (name: string) => entry(name)?.c;
/** Width over height of the original photo. */
export const imgRatio = (name: string) => entry(name)?.r;
/** Whether a photo has been processed into public/images. */
export const hasImg = (name: string) => Boolean(entry(name));
