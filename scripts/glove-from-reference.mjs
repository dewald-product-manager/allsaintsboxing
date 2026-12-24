// Builds the site icon's boxing glove from the reference illustration in brand-source/glove-reference.png:
// the left glove (side view) is cut off its white ground and recoloured from red to one of the logo's metals
// (silver, as on the logo's own glove, or gold),
// keeping the illustration's own shading, seams and stitching.
//
// Usage: node scripts/glove-from-reference.mjs out.png   (process-logo.mjs imports renderGlove)
import sharp from "sharp";

const SRC = "brand-source/glove-reference.png";
const CROP = { left: 46, top: 83, width: 322, height: 474 }; // the left glove, with a little air around it

const SCALE = 2; // work at twice the source size so the 512 px icon stays crisp

/** Blurs a single-channel float field with a Gaussian of the given sigma (px): two separable passes. */
function blur(field, w, h, sigma) {
  const r = Math.ceil(sigma * 3), kernel = new Float32Array(2 * r + 1);
  let sum = 0;
  for (let j = -r; j <= r; j++) sum += kernel[j + r] = Math.exp(-(j * j) / (2 * sigma * sigma));
  for (let j = 0; j < kernel.length; j++) kernel[j] /= sum;
  const pass = (src, horizontal) => {
    const dst = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = 0;
      for (let j = -r; j <= r; j++) {
        const xx = horizontal ? Math.min(w - 1, Math.max(0, x + j)) : x;
        const yy = horizontal ? y : Math.min(h - 1, Math.max(0, y + j));
        v += kernel[j + r] * src[yy * w + xx];
      }
      dst[y * w + x] = v;
    }
    return dst;
  };
  return pass(pass(field, true), false);
}

const hex = (h) => [1, 3, 5].map((o) => parseInt(h.slice(o, o + 2), 16));
/** Reads a colour off a list of stops at t (0–1). */
const ramp = (stops, t) => {
  const x = Math.min(1, Math.max(0, t)) * (stops.length - 1), j = Math.min(stops.length - 2, Math.floor(x)), f = x - j;
  return [0, 1, 2].map((k) => stops[j][k] + (stops[j + 1][k] - stops[j][k]) * f);
};
// Each metal's body colours are the logo's own gradient stops, darkest to brightest. Metal reflects its own
// colour, so the glint is a pale tint of it rather than pure white.
const METALS = {
  silver: { body: ["#08090b", "#17191c", "#2c2f33", "#44494e", "#555a60", "#6e7072", "#8f9396", "#a6aaad", "#bfc1c3", "#d4d5d3", "#e9e9e5"], glint: "#fbfbf8" },
  gold: { body: ["#1c120a", "#3d2712", "#6c4820", "#96621c", "#b98030", "#d9aa56", "#e7b44e", "#f8d27b"], glint: "#fff3cf" },
};

/** Returns a PNG of the glove in `metal` ("silver" or "gold") on transparency, trimmed to the glove. */
export async function renderGlove(metal = "silver") {
  const BODY = METALS[metal].body.map(hex), GLINT = hex(METALS[metal].glint);
  const src = await sharp(SRC).extract(CROP).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = src.info.width * SCALE, h = src.info.height * SCALE, n = w * h;
  const data = await sharp(src.data, { raw: src.info }).resize(w, h, { kernel: "lanczos3" }).raw().toBuffer();

  // How far each pixel is from the white ground (red has low green and blue).
  const ink = new Float32Array(n);
  for (let i = 0; i < n; i++) ink[i] = (255 - Math.min(data[i * 3 + 1], data[i * 3 + 2])) / 255;

  // The ground is everything reachable from the border through near-white pixels; the rest is glove,
  // so pale highlights inside the glove stay opaque.
  const ground = new Uint8Array(n), stack = [];
  const push = (i) => { if (!ground[i] && ink[i] < 0.12) { ground[i] = 1; stack.push(i); } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (stack.length) {
    const i = stack.pop(), x = i % w, y = (i - x) / w;
    if (x > 0) push(i - 1); if (x < w - 1) push(i + 1); if (y > 0) push(i - w); if (y < h - 1) push(i + w);
  }

  // Split the red illustration into its two lights: the red channel is the soft shading (it never clips),
  // and the green channel only rises where the surface shines.
  const alpha = new Float32Array(n), shade = new Float32Array(n), shine = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    // Glove pixels are opaque; ground pixels on the glove's edge keep their anti-aliasing as partial alpha.
    const a = ground[i] ? Math.min(1, Math.max(0, (ink[i] - 0.02) / 0.6)) : 1;
    if (a <= 0) continue;
    alpha[i] = a;
    // Undo the blend with white on edge pixels so the fringe takes the glove's colour, not a pale halo.
    const [r, g] = [0, 1].map((k) => Math.min(255, Math.max(0, (data[i * 3 + k] - 255 * (1 - a)) / a)));
    shade[i] = (r - 95) / 155;
    shine[i] = Math.pow(Math.min(1, Math.max(0, (g - 38) / 105)), 1.1);
  }

  // Local contrast: lift each pixel's shading away from its surroundings, so seams, folds and stitching
  // read at icon size. The blur is weighted by coverage so the ground does not darken the edge.
  const wShade = shade.map((v, i) => v * alpha[i]);
  const [num, den, fineNum, fineDen] = await Promise.all([
    blur(wShade, w, h, 14 * SCALE), blur(alpha, w, h, 14 * SCALE),
    // A light smoothing removes the source's compression blotches without softening the seams.
    blur(wShade, w, h, 0.9 * SCALE), blur(alpha, w, h, 0.9 * SCALE),
  ]);

  const out = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    if (alpha[i] <= 0) continue;
    const local = den[i] > 0.01 ? num[i] / den[i] : shade[i];
    const smooth = fineDen[i] > 0.01 ? fineNum[i] / fineDen[i] : shade[i];
    const t = smooth + 0.65 * (smooth - local);
    const body = ramp(BODY, Math.pow(Math.min(1, Math.max(0, t)), 1.45));
    for (let k = 0; k < 3; k++) out[i * 4 + k] = Math.round(body[k] + (GLINT[k] - body[k]) * shine[i]);
    out[i * 4 + 3] = Math.round(255 * alpha[i]);
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } }).trim({ threshold: 0 }).png().toBuffer();
}

if (process.argv[1]?.endsWith("glove-from-reference.mjs") && process.argv[2]) {
  const { writeFile } = await import("node:fs/promises");
  await writeFile(process.argv[2], await renderGlove());
}
