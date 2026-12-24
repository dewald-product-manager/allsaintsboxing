// Turns a range's finished apparel mockups into web images for the store.
//
//   node scripts/import-mockups.mjs <range-slug> "<men's pack folder>" "<women's pack folder>"
//
// e.g. node scripts/import-mockups.mjs corner-culture "store assets/All-Saints-Refined-360-Mockups/All-Saints-Corner-Culture-Refined" "store assets/All-Saints-Womens-360-Mockups/All-Saints-Corner-Culture-Womens"
//
// A pack holds mockups/<garment>/<cut>/<colour>/<DESIGN-ID>-<name>.webp (4:5): one finished photograph for each
// design, garment, cut and colour, the model, garment and light the same for every design. Each becomes three files in
// public/apparel/mockups/<fit>/<garment>-<cut>-<colour>/: <id>-1200.avif and <id>-600.avif, and <id>-600.webp for the
// few browsers without AVIF. Metadata is not copied. Files already made from the same source are kept, so a second
// run only does what changed.
//
// The looks each fit has, the range's designs and a version that changes with the photographs go to
// src/data/apparel-mockups.json (the version lets public/_headers keep the files for a year).
//
// Some photographs show a garment that isn't the colour in the file's name: the women's casual and training shorts
// and all the women's trousers are black in both (the name follows the top). Those bone files are skipped, so those
// garments are offered in black only.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import os from "node:os";
import sharp from "sharp";

const [range, menDir, womenDir] = process.argv.slice(2);
if (!range || !menDir || !womenDir) {
  console.error('Usage: node scripts/import-mockups.mjs <range-slug> "<men\'s pack folder>" "<women\'s pack folder>"');
  process.exit(1);
}
const OUT = "public/apparel/mockups";
const DATA = "src/data/apparel-mockups.json";
const SKIP = { women: [/^shorts\/casual\/bone\//, /^shorts\/training\/bone\//, /^trousers\/[^/]+\/bone\//] };
const SIZES = [
  { w: 1200, fmt: "avif", opts: { quality: 56, effort: 4 } },
  { w: 600, fmt: "avif", opts: { quality: 52, effort: 4 } },
  { w: 600, fmt: "webp", opts: { quality: 74, effort: 4 } },
];

function walk(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p, base) : [path.relative(base, p).split(path.sep).join("/")];
  });
}

const jobs = [];
const looks = { men: new Set(), women: new Set() };
const designs = new Set();
const hash = crypto.createHash("sha1");
for (const [fit, dir] of [["men", menDir], ["women", womenDir]]) {
  const root = path.join(dir, "mockups");
  if (!fs.existsSync(root)) throw new Error(`No mockups folder in ${dir}`);
  for (const rel of walk(root).sort()) {
    const m = rel.match(/^(\w+)\/(\w+)\/(black|bone)\/([A-Z]{2,3}-\d{2})-[^/]+\.(webp|png|jpe?g)$/i);
    if (!m) continue;
    if ((SKIP[fit] ?? []).some((rx) => rx.test(rel))) continue;
    const [, garment, cut, colour, id] = m;
    const look = `${garment}-${cut}-${colour}`.toLowerCase();
    const src = path.join(root, rel);
    looks[fit].add(look);
    designs.add(id.toUpperCase());
    hash.update(`${fit}/${rel}:`).update(fs.readFileSync(src));
    jobs.push({ src, dest: path.join(OUT, fit, look, id.toLowerCase()) });
  }
}
if (!jobs.length) throw new Error("No mockups found.");

let done = 0;
let made = 0;
const odd = new Set();
async function run(job) {
  const stat = fs.statSync(job.src);
  fs.mkdirSync(path.dirname(job.dest), { recursive: true });
  const meta = await sharp(job.src).metadata();
  if (Math.abs(meta.width / meta.height - 0.8) > 0.01) odd.add(`${job.src} ${meta.width}x${meta.height}`);
  for (const s of SIZES) {
    const file = `${job.dest}-${s.w}.${s.fmt}`;
    if (fs.existsSync(file) && fs.statSync(file).mtimeMs >= stat.mtimeMs) continue;
    await sharp(job.src).resize(s.w, Math.round(s.w * 1.25), { fit: "cover", withoutEnlargement: true })[s.fmt](s.opts).toFile(file);
    made++;
  }
  if (++done % 50 === 0) console.log(`${done} / ${jobs.length}`);
}
const queue = [...jobs];
const workers = Array.from({ length: Math.max(2, Math.min(6, os.cpus().length - 2)) }, async () => {
  while (queue.length) await run(queue.shift());
});
await Promise.all(workers);

const data = fs.existsSync(DATA) ? JSON.parse(fs.readFileSync(DATA, "utf8")) : {};
data[range] = {
  v: hash.digest("hex").slice(0, 8),
  designs: [...designs].sort(),
  looks: { men: [...looks.men].sort(), women: [...looks.women].sort() },
};
fs.writeFileSync(DATA, `${JSON.stringify(data, null, 1)}\n`);
console.log(`${jobs.length} mockups, ${made} files written, version ${data[range].v}`);
if (odd.size) console.log(`Not 4:5 (cropped to fit):\n${[...odd].join("\n")}`);
