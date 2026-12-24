// Renders the site icon's boxing glove: an original drawing, shaded in code, so the academy owns it outright.
//
// The glove is four flat shapes (cuff, strap, fist, thumb). Each becomes a height field: a rounded "pillow" profile
// from its distance to the edge plus a broad dome, so it reads as stuffed leather. Normals from that height are
// lit like a studio product shot: a soft key light from the top left, a cool rim from the right and a
// leather sheen, with contact shadows where one part tucks behind another.
//
// Usage: import { renderGlove } from "./render-glove.mjs"; const png = await renderGlove(1024);
//        or `node scripts/render-glove.mjs out.png` to look at it.
import sharp from "sharp";

// Drawn in a 1000 × 1000 box, seen from the thumb side: the cuff at the bottom, the fist curling forward to the
// right, the thumb lying along its front. TILT leans the whole glove forward a little, as in a product shot.
const TILT = "rotate(14 520 560)";
const SHAPES = {
  // The wrist cuff: a padded tube, flaring a little towards its open end.
  cuff: "M318 676 L636 676 C648 752 656 836 654 900 C653 918 640 930 622 930 L334 930 C316 930 303 918 302 900 C300 836 306 752 318 676 Z",
  // The hook-and-loop strap wrapped round the cuff.
  strap: "M311 738 L645 738 C649 784 652 826 653 862 L303 862 C303 826 306 784 311 738 Z",
  // The fist, thumb included: a long back-of-hand line up from the cuff, a full domed top, the knuckle pad
  // bulging out over the front, then the thumb sweeping back down to the wrist.
  fist: "M318 708 C298 620 284 500 286 396 C288 226 380 108 546 100 C704 94 812 166 842 292 C864 384 858 456 832 506 C824 520 814 528 804 534 C824 552 834 584 828 620 C816 684 758 724 688 736 C620 746 560 744 520 738 C440 730 380 724 318 708 Z",
};
// The thumb is the part of the fist below this crease: from the wrist up along the front, its tip tucked under the
// curled fingers. THUMB closes the crease round everything below it.
const CREASE = "M806 534 C748 568 668 634 610 700 C598 714 590 724 586 736";
const THUMB = "M806 534 C748 568 668 634 610 700 C598 714 590 724 586 736 L586 990 L990 990 L990 534 Z";
// The stitched seam between the back-of-hand panel and the side panel, drawn as an open line.
const SEAM = "M340 702 C322 610 310 500 312 400 C314 250 396 150 548 144 C690 138 776 200 800 306 C812 360 812 412 798 456";
// Stitching along the strap's edges, the strap's end where it overlaps itself, and the cuff's rolled opening.
const STITCH = "M318 752 L640 752 M308 848 L650 848";
const STRAP_END = "M402 740 L398 860";
const STRAP_TAB = "M311 738 L403 738 L399 862 L303 862 C303 826 306 784 311 738 Z";
const CUFF_ROLL = "M306 900 L652 900";

/** A shape's coverage (0–1) at size × size. */
async function mask(d, size, stroke = 0, extra = "") {
  const paint = stroke ? `fill="none" stroke="#fff" stroke-width="${stroke}" stroke-linecap="round" ${extra}` : `fill="#fff"`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="${size}" height="${size}"><path d="${d}" transform="${TILT}" ${paint}/></svg>`;
  const raw = await sharp(Buffer.from(svg)).ensureAlpha().extractChannel(3).raw().toBuffer();
  return Float32Array.from(raw, (v) => v / 255);
}

/** Euclidean-ish distance (in px) from each inside pixel to the edge: two-pass chamfer. */
function distance(m, n) {
  const INF = 1e9, d = new Float32Array(n * n);
  for (let i = 0; i < d.length; i++) d[i] = m[i] > 0.5 ? INF : 0;
  const a = 1, b = Math.SQRT2;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x; if (!d[i]) continue;
    let v = d[i];
    if (x > 0) v = Math.min(v, d[i - 1] + a);
    if (y > 0) { v = Math.min(v, d[i - n] + a); if (x > 0) v = Math.min(v, d[i - n - 1] + b); if (x < n - 1) v = Math.min(v, d[i - n + 1] + b); }
    d[i] = v;
  }
  for (let y = n - 1; y >= 0; y--) for (let x = n - 1; x >= 0; x--) {
    const i = y * n + x; if (!d[i]) continue;
    let v = d[i];
    if (x < n - 1) v = Math.min(v, d[i + 1] + a);
    if (y < n - 1) { v = Math.min(v, d[i + n] + a); if (x < n - 1) v = Math.min(v, d[i + n + 1] + b); if (x > 0) v = Math.min(v, d[i + n - 1] + b); }
    d[i] = v;
  }
  return d;
}

/** Gaussian-like blur of a float field: three box passes each way (running sums, so any radius is cheap). */
async function blur(f, n, sigma) {
  const r = Math.max(1, Math.round(Math.sqrt((12 * sigma * sigma) / 3 + 1) / 2 - 0.5));
  let a = Float32Array.from(f), b = new Float32Array(n * n);
  const pass = (src, dst, horizontal) => {
    for (let line = 0; line < n; line++) {
      const at = (k) => (horizontal ? line * n + k : k * n + line);
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += src[at(Math.min(n - 1, Math.max(0, k)))];
      for (let k = 0; k < n; k++) {
        dst[at(k)] = sum / (2 * r + 1);
        sum += src[at(Math.min(n - 1, k + r + 1))] - src[at(Math.max(0, k - r))];
      }
    }
  };
  for (let i = 0; i < 3; i++) { pass(a, b, true); pass(b, a, false); }
  return a;
}

/** Height field of one part: rounded rim (radius `rim` px) on a broad dome. */
async function height(m, n, rim, dome) {
  const d = distance(m, n);
  const broad = await blur(m, n, n * 0.09);
  const h = new Float32Array(n * n);
  for (let i = 0; i < h.length; i++) {
    if (m[i] <= 0) continue;
    const t = Math.min(d[i], rim) / rim;
    h[i] = rim * Math.sqrt(1 - (1 - t) * (1 - t)) + dome * broad[i];
  }
  // Smooth away the chamfer distance's facets; keep the outline crisp by re-masking.
  const sm = await blur(h, n, n * 0.006);
  for (let i = 0; i < h.length; i++) h[i] = m[i] > 0 ? sm[i] : 0;
  return h;
}

/** Soft value noise for the leather grain. */
async function grain(n, seed = 7) {
  let s = seed;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const g = new Float32Array(n * n);
  for (let i = 0; i < g.length; i++) g[i] = rnd();
  return blur(g, n, Math.max(0.6, n / 900));
}

const norm = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); };

export async function renderGlove(size = 1024) {
  const n = size, k = n / 1000;
  // Bottom to top. rim: radius of the rounded edge; dome: how much the part swells in the middle.
  const LAYERS = [
    { name: "cuff", rim: 26, dome: 10, tube: 90 },
    { name: "strap", rim: 12, dome: 6, lift: 16, tube: 96 },
    { name: "fist", rim: 170, dome: 130 },
  ];
  const masks = await Promise.all(LAYERS.map((l) => mask(SHAPES[l.name], n)));
  const heights = await Promise.all(LAYERS.map((l, j) => height(masks[j], n, l.rim * k, l.dome * k)));
  LAYERS.forEach((l, j) => { if (l.lift) for (let i = 0; i < n * n; i++) if (masks[j][i] > 0) heights[j][i] += l.lift * k; });
  // The cuff and strap wrap round the wrist: bend them like a tube across the glove's (untilted) width.
  const cos = Math.cos((14 * Math.PI) / 180), sin = Math.sin((14 * Math.PI) / 180);
  LAYERS.forEach((l, j) => {
    if (!l.tube) return;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x; if (masks[j][i] <= 0) continue;
      const px = cos * (x / k - 520) + sin * (y / k - 560) + 520; // back into the drawing's frame
      const u = Math.min(1, Math.abs((px - 478) / 182));
      heights[j][i] += l.tube * k * Math.sqrt(1 - u * u);
    }
  });
  const gr = await grain(n);
  const [cuff, strap, fist] = [0, 1, 2];

  // Grooves: the panel seam, the strap's stitching, the strap's overlapping end and the cuff's rolled opening.
  const groove = async (j, d, width, depth, extra = "") => {
    const g = await blur(await mask(d, n, width, extra), n, 1.6 * k);
    for (let i = 0; i < n * n; i++) if (masks[j][i] > 0) heights[j][i] -= depth * k * g[i];
  };
  // The thumb swells out of the fist below the crease, and the crease itself folds in deep.
  const thumbMask = (await mask(THUMB, n)).map((v, i) => v * masks[fist][i]);
  const thumb = await height(thumbMask, n, 90 * k, 60 * k);
  for (let i = 0; i < n * n; i++) heights[fist][i] += thumb[i];
  await groove(fist, CREASE, 12, 16);
  await groove(fist, SEAM, 9, 9);
  await groove(strap, STITCH, 4, 3, `stroke-dasharray="11 8"`);
  await groove(strap, STRAP_END, 5, 7);
  await groove(cuff, CUFF_ROLL, 10, 7);
  // The strap's end tab sits a touch proud of the band beneath it.
  const tab = await mask(STRAP_TAB, n);
  for (let i = 0; i < n * n; i++) heights[strap][i] += 4 * k * tab[i];

  // Contact shadows: each part darkens the parts beneath it, softly and a little downwards.
  const shifted = async (m, dx, dy, sigma) => {
    const s = new Float32Array(n * n), ox = Math.round(dx * k), oy = Math.round(dy * k);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const sx = x - ox, sy = y - oy;
      if (sx >= 0 && sy >= 0 && sx < n && sy < n) s[y * n + x] = m[sy * n + sx];
    }
    return blur(s, n, sigma * k);
  };
  const fistShadow = await shifted(masks[fist], -6, 14, 22);
  const strapShadow = await shifted(masks[strap], 0, 6, 7);
  const creaseShade = await blur(await mask(CREASE, n, 16), n, 9 * k);

  // Lights: a large soft key from the top left, a cool rim from the right, camera straight on.
  const L1 = norm([-0.55, -0.7, 0.75]), L2 = norm([0.9, -0.15, 0.35]);
  const H1 = norm([L1[0], L1[1], L1[2] + 1]), H2 = norm([L2[0], L2[1], L2[2] + 1]);
  const ALBEDO = [0.013, 0.0135, 0.0155];

  const out = Buffer.alloc(n * n * 4);
  for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
    const i = y * n + x;
    let a = 0, p = -1;
    for (let j = 0; j < LAYERS.length; j++) { a = Math.max(a, masks[j][i]); if (masks[j][i] > 0.5) p = j; }
    if (a <= 0) continue;
    if (p < 0) p = masks.reduce((best, m, j) => (m[i] > masks[best][i] ? j : best), 0);
    const h = heights[p];
    const gx = (h[i + 1] - h[i - 1]) / 2 + (gr[i + 1] - gr[i - 1]) * 0.35 * k;
    const gy = (h[i + n] - h[i - n]) / 2 + (gr[i + n] - gr[i - n]) * 0.35 * k;
    const N = norm([-gx, -gy, 1]);
    const dot = (L) => N[0] * L[0] + N[1] * L[1] + N[2] * L[2];
    const d1 = Math.max(0, dot(L1)), d2 = Math.max(0, dot(L2));
    const sharp1 = Math.pow(Math.max(0, dot(H1)), 44); // the leather's glint
    const soft1 = Math.pow(Math.max(0, dot(H1)), 7); // the softbox's broad sheen
    const s2 = Math.pow(Math.max(0, dot(H2)), 18);
    const fres = Math.pow(1 - N[2], 3);
    let occ = 1;
    if (p < fist) occ -= 0.8 * fistShadow[i];
    if (p === cuff) occ -= 0.55 * strapShadow[i];
    if (p === fist) occ -= 0.8 * creaseShade[i];
    occ = Math.max(0.1, occ);
    const rgb = [0, 1, 2].map((c) => {
      const lin = ALBEDO[c] * (0.35 + 2.6 * d1 + 0.9 * d2) * occ
        + (0.5 * sharp1 + 0.05 * soft1) * occ + [0.12, 0.15, 0.2][c] * s2 + [0.05, 0.055, 0.065][c] * fres;
      return Math.round(255 * Math.pow(Math.min(1, lin), 1 / 2.2));
    });
    out[i * 4] = rgb[0]; out[i * 4 + 1] = rgb[1]; out[i * 4 + 2] = rgb[2];
    out[i * 4 + 3] = Math.round(255 * a);
  }
  return sharp(out, { raw: { width: n, height: n, channels: 4 } }).png().toBuffer();
}

if (process.argv[1]?.endsWith("render-glove.mjs") && process.argv[2]) {
  const { writeFile } = await import("node:fs/promises");
  await writeFile(process.argv[2], await renderGlove(Number(process.argv[3]) || 1024));
}
