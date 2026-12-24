// Writes the logo files to download and use anywhere (print, documents, social posts) into brand-source/logos/:
//   all-saints-boxing-logo.svg / .png     the full logo: star, A, S, glove, "ALL SAINTS" and "BOXING"
//   all-saints-boxing-text.svg / .png     "ALL SAINTS / BOXING" on its own
//   all-saints-boxing-emblem.svg / .png   the star with the A, S and glove
//   all-saints-boxing-star.svg / .png     the star on its own
// All are the academy's clean vector logo, the one with the correct A (the textured gold PNG has a misshapen A).
// The logo, text and emblem are its parts as cropped for the site (public/brand/, from scripts/process-logo.mjs).
// In the logo the A, S and glove cut gaps into the star, so the star on its own is drawn whole: its outline runs on
// along the logo's own edges at the logo's band width, finished in the logo's own gold face, bevel, side and shadow.
// SVGs are vector; PNGs are transparent and print-sized.
//
// Usage: node scripts/export-logos.mjs   (also run by scripts/process-logo.mjs)
import sharp from "sharp";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const SRC = "brand-source/all-saints-boxing-3d-vector-transparent.svg";
const OUT = "brand-source/logos";
const NAME = "all-saints-boxing";

/** Where the line through a and b crosses the line through c and d. */
function meet(a, b, c, d) {
  const den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]);
  const p = a[0] * b[1] - a[1] * b[0], q = c[0] * d[1] - c[1] * d[0];
  return [(p * (c[0] - d[0]) - (a[0] - b[0]) * q) / den, (p * (c[1] - d[1]) - (a[1] - b[1]) * q) / den];
}

/** The polygon moved inwards by `t` on every edge, mitred (for a polygon wound clockwise on screen). */
function inset(poly, t) {
  const n = poly.length, lines = [];
  for (let i = 0; i < n; i++) {
    const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % n];
    const len = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
    lines.push([x1 + nx * t, y1 + ny * t, x2 - x1, y2 - y1]);
  }
  return lines.map((b, i) => {
    const a = lines[(i + n - 1) % n];
    const d = a[2] * b[3] - a[3] * b[2], s = ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / d;
    return [a[0] + a[2] * s, a[1] + a[3] * s];
  });
}

/**
 * The logo's star, whole. Its five tips and the straight runs of its outer edge are read off the logo's own star
 * (#star-geom, in the logo's 1080 frame); the corners the A, S and glove hide are where those edges meet. The open
 * centre is the outline moved in by the logo's band width (24: the arms run from y 330 to 354).
 */
export function wholeStar() {
  const T = [537, 181], R = [810, 330], BR = [686, 623], BL = [377, 623], L = [264, 330];
  const outer = [
    T,
    meet(T, [589, 316], [0, 330], [1, 330]), // the top point's right edge meets the arms' top edge
    R,
    meet(R, [775, 354], BR, [652, 539]), // hidden by the S
    BR,
    meet(BR, [591, 578], BL, [489, 570]), // hidden by the glove
    BL,
    meet(BL, [417, 539], L, [380, 419]), // hidden by the A
    L,
    [474, 330],
  ];
  const d = (poly) => `M${poly.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(" L")}Z`;
  return `${d(outer)} ${d(inset(outer, 24))}`;
}

/** Crops an SVG's viewBox to its ink (measured at 4×), with a hair of margin, as scripts/process-logo.mjs does. */
async function cropToInk(svg) {
  const scale = 4;
  const { data, info } = await sharp(Buffer.from(svg), { density: 72 * scale })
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
  const out = svg.replace(/width="1080" height="1080" viewBox="0 0 1080 1080"/, `width="${vw}" height="${vh}" viewBox="${vx} ${vy} ${vw} ${vh}"`);
  if (out === svg) throw new Error("could not set the viewBox");
  return out;
}

/** The star on its own: the logo's star group exactly (shadow, side, face, bevel), drawing the whole star. */
async function starSvg() {
  const svg = await readFile(SRC, "utf8");
  const defsEnd = svg.indexOf("</defs>") + "</defs>".length;
  const body = svg.slice(defsEnd, svg.lastIndexOf("</svg>"));
  const groupAt = (marker) => body.lastIndexOf("<g ", body.indexOf(marker));
  const group = body.slice(groupAt('<use xlink:href="#star-geom"'), groupAt('<use xlink:href="#a-geom"'));
  let head = svg.slice(0, defsEnd).replace(/<clipPath id="glove-[\s\S]*?<\/clipPath>\s*/g, "");
  const geom = /<path d="[^"]*" fill-rule="evenodd" id="star-geom"\/>/;
  if (!geom.test(head) || !group) throw new Error("the vector logo's star has changed: check scripts/export-logos.mjs");
  head = head.replace(geom, `<path d="${wholeStar()}" fill-rule="evenodd" id="star-geom"/>`);
  return cropToInk(`${head}${group}</svg>`);
}

/** A transparent PNG `width` px wide. */
async function png(svg, width, file) {
  const vw = Number(/viewBox="[-\d.]+ [-\d.]+ ([\d.]+)/.exec(svg)[1]);
  await sharp(Buffer.from(svg), { density: (72 * width) / vw }).resize({ width }).png({ compressionLevel: 9 }).toFile(file);
}

export async function exportLogos() {
  await mkdir(OUT, { recursive: true });
  const files = [
    ["logo", await readFile("public/brand/logo-full.svg", "utf8"), 4000],
    ["text", await readFile("public/brand/logo-word.svg", "utf8"), 4000],
    ["emblem", await readFile("public/brand/logo-mark.svg", "utf8"), 3000],
    ["star", await starSvg(), 3000],
  ];
  for (const [part, svg, width] of files) {
    await writeFile(`${OUT}/${NAME}-${part}.svg`, svg);
    await png(svg, width, `${OUT}/${NAME}-${part}.png`);
  }
  console.log(`logos: ${files.map(([p]) => p).join(", ")} in ${OUT}/`);
}

if (process.argv[1]?.endsWith("export-logos.mjs")) await exportLogos();
