// Makes every photo in public/images load as light as it can, and records what exists in src/data/images.json.
// Runs before every build (npm run build) and after npm run images; it only does work for new or changed photos.
//
// For each photo it writes, next to the existing WebP files:
//   - WebP and AVIF at up to five widths: xs 480, sm 900, md 1400, lg 2000, xl 2800 (never enlarged)
//   - the same for a cut-out (name-cut.webp) at sm, md and lg
// The manifest gives each photo its widths, its average colour (shown while it loads) and a short content hash,
// which src/lib/img.ts adds to every URL so the files can be cached for a year (public/_headers) and still update.
//
// Source of truth: the original in brand-source/photos/ when there is one, else the largest WebP already here.
// Existing sm/lg/xl WebP files are kept as they are (re-encoding them would only lose quality).
import sharp from "sharp";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

// Windows keeps files open while sharp caches them, which blocks overwriting; write through buffers instead.
sharp.cache(false);

const DIR = path.resolve("public/images");
const ORIGINALS = path.resolve("brand-source/photos");
const MANIFEST = path.resolve("src/data/images.json");

const WIDTHS = { xs: 480, sm: 900, md: 1400, lg: 2000, xl: 2800 };
const CUT_WIDTHS = { sm: 900, md: 1400, lg: 2000 };
// AVIF at q50 looks like WebP at q74 and is 20–40% smaller on detailed photos.
const AVIF = { quality: 50, effort: 4, chromaSubsampling: "4:2:0" };
const WEBP = { quality: 74, effort: 5 };

const files = new Set(readdirSync(DIR));
const names = [...new Set([...files].map((f) => f.match(/^(.+?)-(?:xs|sm|md|lg|xl)\.webp$/)?.[1]).filter((n) => n && !n.endsWith("-cut")))].sort();

const mtime = (f) => (existsSync(f) ? statSync(f).mtimeMs : 0);
const fresh = (out, src) => existsSync(out) && mtime(out) >= mtime(src);

function originalFor(name) {
  for (const ext of [".jpg", ".jpeg", ".png", ".webp"]) {
    const f = path.join(ORIGINALS, name + ext);
    if (existsSync(f)) return f;
  }
  for (const s of ["xl", "lg", "md", "sm"]) {
    const f = path.join(DIR, `${name}-${s}.webp`);
    if (existsSync(f)) return f;
  }
  return null;
}

async function variants(name, src, widths, isCut) {
  const meta = await sharp(src).rotate().metadata();
  const srcW = meta.autoOrient?.width ?? meta.width;
  const srcH = meta.autoOrient?.height ?? meta.height;
  const out = {};
  let made = 0, last = 0;
  for (const [key, w] of Object.entries(widths)) {
    // Never enlarged: a size the source can't fill is made at the source's own width, once.
    const width = Math.min(w, srcW);
    if (width === last) continue;
    last = width;
    out[key] = width;
    for (const fmt of ["webp", "avif"]) {
      const file = path.join(DIR, `${name}-${key}.${fmt}`);
      // Keep the hand-made sm/lg/xl WebP files; only fill the gaps.
      // Keep the hand-made sm/lg/xl WebP files when they are the width the manifest promises; fill the gaps.
      if (fmt === "webp" && existsSync(file) && file !== src && (["sm", "lg", "xl"].includes(key) || fresh(file, src)) && (await sharp(file).metadata()).width === width) continue;
      if (fmt === "webp" && file === src) continue;
      if (fmt === "avif" && fresh(file, src)) continue;
      const img = sharp(src).rotate().resize({ width, withoutEnlargement: true });
      writeFileSync(file, await (fmt === "webp" ? img.webp({ ...WEBP, ...(isCut && { alphaQuality: 90 }) }) : img.avif(AVIF)).toBuffer());
      made++;
    }
  }
  return { widths: out, ratio: +(srcW / srcH).toFixed(4), made };
}

async function colour(src) {
  const { dominant } = await sharp(src).resize(64).stats();
  const { channels } = await sharp(src).resize(64).stats();
  // The mean reads truer than the dominant bin on dark, graded photos; fall back to dominant if stats are odd.
  const [r, g, b] = channels.length >= 3 ? channels.slice(0, 3).map((c) => c.mean) : [dominant.r, dominant.g, dominant.b];
  // Darkened toward the page's coal so a placeholder never flashes brighter than the photo will look on the dark site.
  const dim = (v, base) => Math.round(base + (v - base) * 0.45);
  return `#${[dim(r, 18), dim(g, 18), dim(b, 20)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

const hash = (file) => createHash("sha1").update(readFileSync(file)).digest("hex").slice(0, 8);

const manifest = {};
let total = 0;
for (const name of names) {
  const src = originalFor(name);
  if (!src) continue;
  const v = await variants(name, src, WIDTHS, false);
  total += v.made;
  const lg = path.join(DIR, `${name}-${existsSync(path.join(DIR, `${name}-lg.webp`)) ? "lg" : "sm"}.webp`);
  const entry = {
    w: v.widths,
    r: v.ratio,
    c: await colour(lg),
    v: hash(lg),
  };
  const cutSrc = path.join(DIR, `${name}-cut.webp`);
  if (files.has(`${name}-cut.webp`)) {
    const cut = await variants(`${name}-cut`, cutSrc, CUT_WIDTHS, true);
    total += cut.made;
    entry.cut = { w: cut.widths, v: hash(cutSrc) };
  }
  manifest[name] = entry;
}

const json = "{\n" + Object.entries(manifest).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n") + "\n}\n";
if (!existsSync(MANIFEST) || readFileSync(MANIFEST, "utf8") !== json) writeFileSync(MANIFEST, json);
console.log(`optimize-images: ${names.length} photos, ${total} files written`);
