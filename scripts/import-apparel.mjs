// Turns the apparel master collection into web artwork for the store's mockups.
//
//   node scripts/import-apparel.mjs "<path to All-Saints-Boxing-Master-Collection>"
//
// Reads "00 - Artwork Index.csv", trims each design to its artwork, and writes small transparent AVIF and WebP files
// to public/apparel/ (480 px for cards, 1000 px for the product viewer), plus src/data/apparel-designs.json.
// The master files stay where they are: they are the print source. These copies are for the screen only.
//
// Designs on clearance hold (real people's likenesses or film characters, see docs/store-assets.md) are listed in
// the data as held and are NOT copied to public/, so they can't be reached on the site. Pass --include-held only
// once permission is in writing.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

const root = process.argv[2];
const includeHeld = process.argv.includes("--include-held");
if (!root || !fs.existsSync(path.join(root, "00 - Artwork Index.csv"))) {
  console.error('Usage: node scripts/import-apparel.mjs "<master collection folder>" [--include-held]');
  process.exit(1);
}

const OUT = "public/apparel";
const DATA = "src/data/apparel-designs.json";
fs.mkdirSync(OUT, { recursive: true });

const RANGES = {
  "All Saints Core": "core",
  "Corner Culture": "corner-culture",
  "Motion Theory": "motion-theory",
  "Everyday Fighters": "everyday-fighters",
  "Immortal Rounds": "immortal-rounds",
  "Old School Rituals": "old-school-rituals",
  "Street Revolution": "street-revolution",
};
// Only the original, fictional figure in Immortal Rounds is clear. Everything else in that range shows a real
// boxer or a film character and waits for written permission.
const CLEAR_IN_HELD_RANGE = new Set(["IR-08"]);
const held = (id) => id.startsWith("IR-") && !CLEAR_IN_HELD_RANGE.has(id);

const slugify = (s) => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// A small CSV reader: quoted fields may hold commas.
function parseCsv(text) {
  const rows = [];
  for (const line of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    if (!line.trim()) continue;
    const cells = [];
    let cur = "", q = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
      else if (c === "," && !q) { cells.push(cur); cur = ""; }
      else cur += c;
    }
    cells.push(cur);
    rows.push(cells);
  }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

const rows = parseCsv(fs.readFileSync(path.join(root, "00 - Artwork Index.csv"), "utf8"));
const designs = new Map();

for (const r of rows) {
  const range = RANGES[r.Range];
  if (!range) continue;
  // "AS-05 Focus - Dark Garment" -> id AS-05, name Focus, art dark
  const m = r.Artwork.match(/^([A-Z]{2}-\d{2})\s+(.*?)(?:\s+-\s+(Dark|Light) Garment)?$/);
  if (!m) continue;
  const [, id, rawName, tone] = m;
  // Quote editions are named "Person - Quote": the quote is the design's name.
  const name = rawName.includes(" - ") ? rawName.split(" - ").slice(1).join(" - ") : rawName;
  const d = designs.get(id) ?? { id, slug: slugify(name), name, range, art: {}, held: held(id) };
  d.art[tone ? tone.toLowerCase() : "any"] = path.join(root, r.Path);
  designs.set(id, d);
}

async function render(src) {
  // Vector typography is drawn large, then trimmed like the PNGs to the artwork's own edges.
  const input = src.endsWith(".svg") ? sharp(fs.readFileSync(src), { density: 300 }) : sharp(src);
  const { data, info } = await input.ensureAlpha().trim({ threshold: 1 }).png().toBuffer({ resolveWithObject: true });
  return { img: sharp(data), w: info.width, h: info.height };
}

/** "light" when nearly all the ink is light, "dark" when nearly all is dark, else "mixed". */
async function inkOf(img) {
  const { data, info } = await img.clone().resize({ width: 240, withoutEnlargement: true }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let n = 0, light = 0, dark = 0;
  for (let i = 0; i < data.length; i += info.channels) {
    if (data[i + 3] < 160) continue;
    const l = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
    n++;
    if (l > 0.55) light++;
    else if (l < 0.3) dark++;
  }
  if (!n) return "mixed";
  return light / n > 0.85 ? "light" : dark / n > 0.85 ? "dark" : "mixed";
}

const out = [];
let written = 0, skipped = 0;
for (const d of [...designs.values()].sort((a, b) => a.id.localeCompare(b.id))) {
  const entry = { id: d.id, slug: d.slug, name: d.name, range: d.range, held: d.held, art: {} };
  if (d.held && !includeHeld) {
    for (const tone of Object.keys(d.art)) entry.art[tone] = null;
    out.push(entry);
    skipped++;
    continue;
  }
  for (const [tone, src] of Object.entries(d.art)) {
    const { img, w, h } = await render(src);
    const base = `${d.id.toLowerCase()}${tone === "any" ? "" : `-${tone}`}`;
    const hash = crypto.createHash("md5");
    for (const size of [480, 1000]) {
      const sized = img.clone().resize({ width: w >= h ? size : null, height: h > w ? size : null, withoutEnlargement: true });
      const webp = await sized.clone().webp({ quality: 82, alphaQuality: 90, effort: 5 }).toBuffer();
      const avif = await sized.clone().avif({ quality: 58, effort: 5 }).toBuffer();
      fs.writeFileSync(path.join(OUT, `${base}-${size}.webp`), webp);
      fs.writeFileSync(path.join(OUT, `${base}-${size}.avif`), avif);
      hash.update(webp);
      written += 2;
    }
    entry.art[tone] = { file: base, r: +(w / h).toFixed(4), v: hash.digest("hex").slice(0, 8) };
    // Artwork drawn for either colour can still be all light ink (cream and gold for black garments) or all dark
    // ink (for bone): measured here, so the site only offers the garment colour the print shows up on.
    if (tone === "any") {
      const ink = await inkOf(img);
      if (ink !== "mixed") entry.art[tone].ink = ink;
    }
  }
  out.push(entry);
}

fs.writeFileSync(DATA, JSON.stringify(out, null, 1) + "\n");
console.log(`import-apparel: ${out.length} designs (${skipped} on clearance hold, not published), ${written} files in ${OUT}/`);
