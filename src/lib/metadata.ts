import type { Metadata } from "next";
import { site } from "@/data/site";
import { designById, lookFor, mockSrc, type Design } from "@/data/apparel";
import type { Product } from "@/data/products";
import { absolute, asset } from "./base";
import { imgSrc } from "./img";
import { productShots } from "./product-shots";

type Cover = { url: string; alt: string };

/** Page paths are relative to the project. Media URLs already include the GitHub Pages base path. */
export function photo(name: string, alt: string): Cover {
  return { url: imgSrc(name), alt };
}

export function designCover(design?: Design): Cover | undefined {
  if (!design) return;
  return { url: mockSrc(design, lookFor(design.range), 600, "webp"), alt: `${design.name} boxing tee` };
}

export function productCover(product: Product): Cover | undefined {
  if (product.mock) {
    const d = designById(product.mock.design);
    if (!d) return;
    const look = lookFor(d.range, { garment: product.mock.garment });
    return { url: mockSrc(d, look, 600, "webp"), alt: product.name };
  }
  const shot = productShots(product)[0];
  if (shot) return photo(shot.name, shot.alt);
}

/** Next replaces nested metadata on child routes. Build both share cards from the same source as the canonical. */
export function pageMeta(
  path: string,
  heading: string,
  description: string,
  cover: Cover = photo("hero-ring", "Boxing gloves hanging in a spotlit ring corner"),
): Metadata {
  const url = absolute(asset(path));
  const title = `${heading} | ${site.shortName}`;
  const images = [{ url: absolute(cover.url), alt: cover.alt }];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "en_ZA", siteName: site.name, title, description, url, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
