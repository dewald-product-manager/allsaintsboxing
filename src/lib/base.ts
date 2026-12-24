// Where the site is served from. Empty at a domain's root (the Cloudflare Worker, or GitHub Pages on a custom domain);
// "/allsaintsboxing" on GitHub Pages' project address (set by .github/workflows/pages.yml). Next adds it to its own
// links and files; asset() adds it to the site's files that are referenced by plain URLs (photos, logos, audio, icons).
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const asset = (path: string) => `${BASE}${path}`;

/** A full address for a file whose path already includes BASE (social cards). Metadata would add BASE a second time
 *  to a relative path, so these go in absolute. */
export const absolute = (path: string) => new URL(path, process.env.NEXT_PUBLIC_SITE_URL ?? "https://allsaintsboxing.co.za").toString();
