import path from "node:path";
import type { NextConfig } from "next";

// Static export: `next build` writes plain HTML/CSS/JS to `out/`, which Cloudflare serves.
// The Worker in worker/index.ts serves out/ and handles /api/apply, /api/order and /api/contact.
const nextConfig: NextConfig = {
  output: "export",
  // GitHub Pages serves the site from /allsaintsboxing/ unless it has its own domain (src/lib/base.ts).
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  trailingSlash: true,
  // The image optimiser needs a server; images are pre-sized by scripts/process-images.mjs.
  images: { unoptimized: true },
  reactStrictMode: true,
  // No "N" badge in the corner while developing; errors still show when there are any.
  devIndicators: false,
  turbopack: {
    root: path.resolve("."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
