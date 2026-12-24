import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { BASE } from "@/lib/base";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/checkout/", "/api/"] }],
    sitemap: new URL(`${BASE}/sitemap.xml`, site.url).toString(),
  };
}
