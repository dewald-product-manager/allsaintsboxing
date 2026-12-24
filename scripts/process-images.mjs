// Turns source photos into web-ready WebP files in public/images.
// Usage: node scripts/process-images.mjs <folder with source photos>
// Each photo gets extra-large (2800px), large (2000px) and small (900px) versions, with metadata removed.
// Give it originals of at least 2800px on the long side: smaller sources are never enlarged,
// so the site can only show them small (see docs/image-prompts.md).
// Photos named sil-red-* also get a cut-out (transparent background) version,
// used where the figure overlaps the headline.
import sharp from 'sharp';
import { readdir, mkdir } from 'node:fs/promises';
import path from 'node:path';

const src = process.argv[2];
if (!src) {
  console.error('Pass the folder that holds the source photos.');
  process.exit(1);
}
const out = path.resolve('public/images');
await mkdir(out, { recursive: true });

const skip = new Set(['form-page1.jpg']);
const files = (await readdir(src)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f) && !skip.has(f));

for (const file of files) {
  const name = file.replace(/\.[^.]+$/, '');
  const input = path.join(src, file);
  const meta = await sharp(input).metadata();
  const longest = Math.max(meta.width ?? 0, meta.height ?? 0);
  for (const [suffix, width, quality] of [
    ['xl', 2800, 72],
    ['lg', 2000, 74],
    ['sm', 900, 72],
  ]) {
    // No -xl for sources that are too small to fill it: src/lib/img.ts leaves those out of srcset.
    if (suffix === 'xl' && longest < 2800) continue;
    await sharp(input)
      .rotate()
      .resize({ width, height: width, fit: 'inside', withoutEnlargement: true })
      .webp({ quality })
      .toFile(path.join(out, `${name}-${suffix}.webp`));
  }

  if (name.startsWith('sil-red')) {
    // The figure is near-black on a bright red backdrop, so the red channel separates them:
    // dark red values become opaque, bright red becomes transparent.
    const { data: resized, info } = await sharp(input)
      .rotate()
      .resize({ width: 2800, withoutEnlargement: true })
      .png()
      .toBuffer({ resolveWithObject: true });
    const alpha = await sharp(resized)
      .extractChannel('red')
      .linear(-255 / 70, (255 * 120) / 70) // red <= 50 -> opaque, red >= 120 -> clear
      .blur(0.6)
      .png()
      .toBuffer();
    await sharp({ create: { width: info.width, height: info.height, channels: 3, background: '#0b0b0c' } })
      .joinChannel(alpha)
      .webp({ quality: 82, alphaQuality: 90 })
      .toFile(path.join(out, `${name}-cut.webp`));
  }
  console.log('done', name);
}

// AVIF and the in-between sizes, plus the manifest the site reads (src/data/images.json).
await import("./optimize-images.mjs");
