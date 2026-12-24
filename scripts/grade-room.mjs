// Gives the academy's own phone photos ("The room": real-ring, real-class, real-sparring) one cinematic look that
// matches the rest of the site: near-neutral monochrome (ink shadows, bone highlights, a breath of gold), deep
// blacks, exposure evened out between photos, a soft vignette, crisper edges and fine film grain.
//
// The photos are only 765 to 1360 px wide. They are enlarged 2x with a high-quality filter and sharpened, and the
// grain is laid at the new size, so they read as clean film at the sizes the site shows them. No detail is invented:
// these are real members, so nothing generative touches their faces. Real resolution needs a reshoot (see
// docs/image-prompts.md).
//
// Source: brand-source/photos/real-originals/<name>.webp (the untouched phone shots, kept for re-grading).
// Output: brand-source/photos/<name>.jpg, which scripts/optimize-images.mjs then turns into the site's sizes.
// Usage: node scripts/grade-room.mjs   then   node scripts/optimize-images.mjs
import sharp from "sharp";
import { existsSync } from "node:fs";

sharp.cache(false);

const NAMES = ["real-ring", "real-class", "real-sparring"];
const SRC = "brand-source/photos/real-originals";
const OUT = "brand-source/photos";
const SCALE = 2;
const TARGET_MEAN = 0.25; // every photo is brought to the same overall exposure: low-key, like the site

const INK = [10, 10, 11];
const BONE = [236, 232, 223]; // --color-bone
const GOLD_PUSH = [7, 3, -4]; // a breath of warmth in the mid-tones, toward the logo's gold
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Deterministic noise, so a re-run gives the same grain.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

async function grade(name, seed) {
  const src = `${SRC}/${name}.webp`;
  if (!existsSync(src)) throw new Error(`missing ${src}`);
  const meta = await sharp(src).metadata();
  const W = meta.width * SCALE, H = meta.height * SCALE;

  // Enlarge, then sharpen gently at the new size (no smoothing: it turns skin to wax). Luminance only.
  const { data: lum } = await sharp(src)
    .greyscale()
    .resize(W, H, { kernel: "lanczos3" })
    .sharpen({ sigma: 1.1, m1: 0.3, m2: 1.4, x1: 2, y2: 8, y3: 12 })
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Film grain: white noise softened into small clumps.
  const rand = rng(seed);
  const noise = Buffer.alloc(W * H);
  for (let i = 0; i < noise.length; i++) {
    const g = (rand() + rand() + rand() + rand() - 2) * 0.866; // about N(0, 0.5)
    noise[i] = Math.max(0, Math.min(255, Math.round(128 + g * 90)));
  }
  const grain = await sharp(noise, { raw: { width: W, height: H, channels: 1 } }).blur(0.45).raw().toBuffer();

  // Exposure: a gamma that moves this photo's mean to the shared target.
  let sum = 0;
  for (let i = 0; i < lum.length; i++) sum += lum[i];
  const mean = sum / lum.length / 255;
  const gamma = Math.log(TARGET_MEAN) / Math.log(mean);

  const out = Buffer.alloc(W * H * 3);
  const cx = W / 2, cy = H / 2, rMax = Math.hypot(cx, cy);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let l = Math.pow(lum[i] / 255, gamma);
      l = l + (l * l * (3 - 2 * l) - l) * 0.55; // S-curve: richer mids, firmer blacks and whites
      l = Math.max(0, (l - 0.035) / 0.965); // crush the deepest shadows to ink
      if (l > 0.62) l = 0.62 + (l - 0.62) * 0.55; // roll off the highlights: white walls settle to grey
      l *= 1 - 0.62 * smooth(0.35, 1.05, Math.hypot(x - cx, y - cy) / rMax); // vignette
      // Grain, strongest in the mid-tones as on film.
      l += ((grain[i] - 128) / 128) * 0.06 * (0.35 + 2.6 * l * (1 - l));
      l = Math.min(1, Math.max(0, l));
      const mid = 4 * l * (1 - l);
      for (let c = 0; c < 3; c++) out[i * 3 + c] = Math.max(0, Math.min(255, Math.round(INK[c] + (BONE[c] - INK[c]) * l + GOLD_PUSH[c] * mid)));
    }
  }
  await sharp(out, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 92, chromaSubsampling: "4:4:4", mozjpeg: true }).toFile(`${OUT}/${name}.jpg`);
  console.log(`${name}: ${meta.width}x${meta.height} -> ${W}x${H}, exposure gamma ${gamma.toFixed(2)}`);
}

let seed = 7;
for (const name of NAMES) await grade(name, seed++);
