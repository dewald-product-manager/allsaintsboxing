import type { MetadataRoute } from "next";
import { site } from "@/data/site";

export const dynamic = "force-static";

// Lets phones and desktops install the site as an app: name, colours and the gold star icons
// (built by scripts/build-icons.mjs). "maskable" icons keep the star inside Android's safe circle.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: "All Saints",
    description: "A pure boxing gym in Lynnwood, Pretoria.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0a0a0b",
    theme_color: "#0a0a0b",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
