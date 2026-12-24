// Cuts a subject off a flat studio background by colour distance, so it can stand in front of type.
// Usage: node scripts/cutout.mjs <source> <name> <bgHex> [tolerance=38] [softness=34] [width=1600]
// Writes public/images/<name>-cut.webp. Place it on the same colour so any soft edge is invisible.
import sharp from "sharp";

const [src, name, bgHex, tol = "38", soft = "34", width = "1600"] = process.argv.slice(2);
const bg = [1, 3, 5].map((i) => parseInt(bgHex.replace("#", "").slice(i - 1, i + 1), 16));
const { data, info } = await sharp(src).rotate().resize({ width: +width }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const out = Buffer.alloc(info.width * info.height * 4);
for (let p = 0, q = 0; p < data.length; p += 3, q += 4) {
  const d = Math.hypot(data[p] - bg[0], data[p + 1] - bg[1], data[p + 2] - bg[2]);
  const a = Math.max(0, Math.min(1, (d - +tol) / +soft));
  out[q] = data[p]; out[q + 1] = data[p + 1]; out[q + 2] = data[p + 2]; out[q + 3] = Math.round(a * 255);
}
await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } })
  .webp({ quality: 84, alphaQuality: 90 })
  .toFile(`public/images/${name}-cut.webp`);
console.log(`public/images/${name}-cut.webp`, info.width, info.height);
