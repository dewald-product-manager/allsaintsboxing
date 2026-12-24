// Builds the site's logo files from the academy's own artwork in brand-source/.
//
// From the transparent vector (all-saints-boxing-3d-vector-transparent.svg), unchanged except for cropping:
//   public/brand/logo-full.svg  – the complete stacked logo (footer)
//   public/brand/logo-mark.svg  – the star, A, S and glove
//   public/brand/logo-mark-192.webp – a small raster of it for the garment mock-ups (src/components/ApparelMock.tsx)
//   public/brand/logo-word.svg  – "ALL SAINTS / BOXING" (header)
//   favicon, tab, home-screen, installed-app and app-store icons – see scripts/build-icons.mjs
//   brand-source/logos/          – the logo, text, emblem and star to download and use anywhere – see scripts/export-logos.mjs
// From the textured gold PNG (all-saints-boxing-textured.png), lifted off its ground:
//   public/brand/logo-full-textured-*.webp – kept as an alternative
//
// Usage: node scripts/process-logo.mjs
import sharp from "sharp";
import { buildIcons } from "./build-icons.mjs";
import { exportLogos } from "./export-logos.mjs";
import { mkdir, readFile, writeFile, readdir, unlink } from "node:fs/promises";

const SRC = "brand-source";
const OUT = "public/brand";
await mkdir(OUT, { recursive: true });

// Remove files from the previous (raster) logo set.
for (const f of await readdir(OUT)) {
  if (/^logo-(mark|word|full)(-\d+)?\.(webp|png)$/.test(f)) await unlink(`${OUT}/${f}`);
}

const svg = await readFile(`${SRC}/all-saints-boxing-3d-vector-transparent.svg`, "utf8");
const defsEnd = svg.indexOf("</defs>") + "</defs>".length;
const head = svg.slice(0, defsEnd);
const body = svg.slice(defsEnd, svg.lastIndexOf("</svg>"));

// The artwork is six top-level groups, in this order.
const starts = [
  ["star", '<use xlink:href="#star-geom"'],
  ["a", '<use xlink:href="#a-geom"'],
  ["s", '<use xlink:href="#s-geom"'],
  ["glove", '<g transform="translate(544 442)'],
  ["allsaints", '<use xlink:href="#allsaints-geom"'],
  ["boxing", '<use xlink:href="#boxing-geom"'],
].map(([name, marker]) => {
  let i = body.indexOf(marker);
  if (i < 0) throw new Error(`missing ${name} in the vector logo`);
  if (marker.startsWith("<use")) i = body.lastIndexOf("<g ", i); // the group that wraps the <use>
  return { name, i };
});
const part = {};
starts.forEach(({ name, i }, n) => (part[name] = body.slice(i, starts[n + 1]?.i ?? body.length)));

/** One variant of the logo, cropped to its own ink. */
async function variant(name, parts) {
  let defs = head;
  if (!parts.includes("glove")) defs = defs.replace(/<clipPath id="glove-[\s\S]*?<\/clipPath>\s*/g, "");
  const inner = parts.map((p) => part[p]).join("");
  const full = `${defs}${inner}</svg>`;

  // Measure the ink at 4x, then crop the viewBox to it (with a hair of margin for the soft shadow).
  const scale = 4;
  const { data, info } = await sharp(Buffer.from(full), { density: 72 * scale * (1080 / 1080) })
    .resize(1080 * scale, 1080 * scale).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let x0 = info.width, y0 = info.height, x1 = 0, y1 = 0;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++)
      if (data[(y * info.width + x) * 4 + 3] > 12) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
  const pad = 2;
  const vx = Math.floor(x0 / scale) - pad, vy = Math.floor(y0 / scale) - pad;
  const vw = Math.ceil(x1 / scale) + pad - vx, vh = Math.ceil(y1 / scale) + pad - vy;
  const cropped = full
    .replace(/width="1080" height="1080" viewBox="0 0 1080 1080"/, `width="${vw}" height="${vh}" viewBox="${vx} ${vy} ${vw} ${vh}"`);
  if (cropped === full) throw new Error("could not set the viewBox");
  await writeFile(`${OUT}/${name}.svg`, cropped);
  console.log(name, `viewBox ${vx} ${vy} ${vw} ${vh}`, `${(cropped.length / 1024).toFixed(0)} KB`);
  return cropped;
}

await variant("logo-full", ["star", "a", "s", "glove", "allsaints", "boxing"]);
const mark = await variant("logo-mark", ["star", "a", "s", "glove"]);
// The mark as a small raster for the garment mock-ups: about 9 KB, where the SVG is 260 KB.
await sharp(Buffer.from(mark), { density: 144 }).resize({ width: 192 }).webp({ quality: 90, alphaQuality: 100 }).toFile(`${OUT}/logo-mark-192.webp`);
await variant("logo-word", ["allsaints", "boxing"]);
// Icons: the logo's gold star in every size and frame (favicon, tab, home screen, installed app, app stores).
await buildIcons();
// The files to download: brand-source/logos/.
await exportLogos();

// The textured gold version (raster only): colour-to-alpha against its flat ground, cropped to the ink.
{
  const { data, info } = await sharp(`${SRC}/all-saints-boxing-textured.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const bg = [data[0], data[1], data[2]];
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let p = 0, q = 0; p < data.length; p += 3, q += 4) {
    let a = 0;
    for (let c = 0; c < 3; c++) {
      const v = data[p + c], b = bg[c];
      a = Math.max(a, v > b ? (v - b) / (255 - b) : (b - v) / b);
    }
    if (a < 0.05) a = 0;
    for (let c = 0; c < 3; c++) out[q + c] = a ? Math.max(0, Math.min(255, Math.round(bg[c] + (data[p + c] - bg[c]) / a))) : 0;
    out[q + 3] = Math.round(a * 255);
  }
  const buf = await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
  const trimmed = await sharp(buf).trim({ threshold: 1 }).toBuffer();
  for (const w of [640, 1400]) {
    await sharp(trimmed).resize({ width: w }).webp({ quality: 92, alphaQuality: 100 }).toFile(`${OUT}/logo-full-textured-${w}.webp`);
  }
  await sharp(trimmed).resize({ width: 1400 }).png({ compressionLevel: 9 }).toFile(`${OUT}/logo-full-textured.png`);
  console.log("logo-full-textured", (await sharp(trimmed).metadata()).width);
}
