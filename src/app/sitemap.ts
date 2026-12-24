import type { MetadataRoute } from "next";
import { programmes } from "@/data/programmes";
import { designPath, designs, designsIn, rangePath, ranges } from "@/data/apparel";
import { categories, productPath, products } from "@/data/products";
import { site } from "@/data/site";
import { BASE } from "@/lib/base";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (path: string, priority: number) => ({ url: new URL(BASE + path, site.url).toString(), priority });
  return [
    u("/", 1),
    u("/train/", 0.8),
    ...programmes.map((p) => u(p.path, 0.9)),
    u("/membership/", 0.9),
    u("/apply/", 0.8),
    u("/first-session/", 0.7),
    u("/about/", 0.7),
    u("/contact/", 0.8),
    u("/store/", 0.7),
    ...categories.map((c) => u(`/store/${c.slug}/`, 0.6)),
    u("/store/all/", 0.5),
    ...products.map((p) => u(productPath(p), 0.5)),
    ...ranges.filter((r) => designsIn(r.slug).length).map((r) => u(rangePath(r), 0.5)),
    ...designs.map((d) => u(designPath(d), 0.4)),
    u("/terms/", 0.3),
    u("/privacy/", 0.3),
  ];
}
