import type { Product } from "@/data/products";
import { hasImg } from "./img";

export type Shot = { name: string; alt: string };

/**
 * A product's photos, in order. Studio shots named product-<slug>, product-<slug>-2, -3, -4 and product-<slug>-detail
 * (see docs/image-prompts.md) take over as soon as they are processed; until then the product's current photo is used.
 */
export function productShots(p: Product): Shot[] {
  const base = `product-${p.slug}`;
  const shots: Shot[] = [];
  if (hasImg(base)) shots.push({ name: base, alt: p.name });
  for (const n of [2, 3, 4]) if (hasImg(`${base}-${n}`)) shots.push({ name: `${base}-${n}`, alt: `${p.name}, view ${n}` });
  if (hasImg(`${base}-detail`)) shots.push({ name: `${base}-detail`, alt: `${p.name}, close-up` });
  if (!shots.length && p.image) shots.push({ name: p.image, alt: p.imageAlt });
  return shots;
}
