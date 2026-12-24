// Placeholder garments for the store's apparel mockups, until the model photographs exist (docs/store-assets.md).
//
//   node scripts/make-garment-bases.mjs [--from <folder of photographs>]
//
// With --from, a photograph named <garment>-<colour>.(jpg|png|webp) in that folder (tee-black.jpg, hoodie-bone.png...)
// replaces the drawing for that garment and colour; it is cropped to the 4:5 frame from the top. Every file's content
// hash goes in src/data/apparel-bases.json, so the site's URLs change when a photograph does (cached for a year).
//
// Draws a tee, hoodie, cap and shorts in black and bone, front on, on the same studio ground as the product photos,
// and writes public/apparel/base/<garment>-<colour>-<750|1500>.<avif|webp>. The print areas in src/data/apparel.ts
// are measured on these drawings (frame 1200 x 1500). When a photograph replaces a placeholder, give it the same
// name and frame, then re-measure its print area.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const fromAt = process.argv.indexOf("--from");
const FROM = fromAt > 0 ? process.argv[fromAt + 1] : null;
const photoFor = (name) => {
  if (!FROM) return null;
  for (const ext of ["jpg", "jpeg", "png", "webp"]) {
    const f = path.join(FROM, `${name}.${ext}`);
    if (fs.existsSync(f)) return f;
  }
  return null;
};

const OUT = "public/apparel/base";
fs.mkdirSync(OUT, { recursive: true });

const COLOURS = {
  black: { body: "#242428", lit: "#3a3a40", deep: "#141416", rib: "#1d1d20", seam: "rgba(255,255,255,0.05)", fold: 0.55 },
  bone: { body: "#e4ddcf", lit: "#f1ece2", deep: "#b9b0a0", rib: "#d8d0c0", seam: "rgba(0,0,0,0.10)", fold: 0.35 },
};

// Garment outlines on a 1200 x 1500 frame, front on, like a ghost-mannequin catalogue shot.
const SHAPES = {
  tee: {
    body: "M462 292 C520 350 680 350 738 292 L868 330 C930 360 990 420 1032 488 L938 606 L866 556 C870 760 872 1000 878 1238 C760 1262 440 1262 322 1238 C328 1000 330 760 334 556 L262 606 L168 488 C210 420 270 360 332 330 Z",
    details: (c) => `
      <path d="M462 292 C520 350 680 350 738 292" fill="none" stroke="${c.rib}" stroke-width="26" stroke-linecap="round"/>
      <path d="M470 300 C522 352 678 352 730 300" fill="none" stroke="${c.seam}" stroke-width="2"/>
      <path d="M262 606 L168 488" stroke="${c.rib}" stroke-width="14"/><path d="M938 606 L1032 488" stroke="${c.rib}" stroke-width="14"/>
      <path d="M334 556 C330 520 332 420 332 330" fill="none" stroke="${c.seam}" stroke-width="3"/>
      <path d="M866 556 C870 520 868 420 868 330" fill="none" stroke="${c.seam}" stroke-width="3"/>
      <path d="M328 1210 C460 1232 740 1232 872 1210" fill="none" stroke="${c.seam}" stroke-width="3"/>`,
    folds: ["M380 700 C420 820 400 980 420 1180", "M820 760 C790 880 810 1020 790 1200", "M600 1080 C560 1140 520 1190 470 1230"],
  },
  hoodie: {
    body: "M430 300 C420 150 780 150 770 300 L900 336 C960 370 1000 450 1016 560 L1046 1110 L930 1130 L878 640 C882 860 884 1060 888 1250 C760 1274 440 1274 312 1250 C316 1060 318 860 322 640 L270 1130 L154 1110 L184 560 C200 450 240 370 300 336 Z",
    details: (c) => `
      <path d="M470 300 C470 210 730 210 730 300 C700 360 500 360 470 300 Z" fill="${c.deep}" opacity="0.85"/>
      <path d="M545 345 L538 520 M655 345 L662 520" stroke="${c.rib}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="538" cy="526" r="9" fill="${c.rib}"/><circle cx="662" cy="526" r="9" fill="${c.rib}"/>
      <path d="M410 880 L790 880 L838 1120 L362 1120 Z" fill="none" stroke="${c.seam}" stroke-width="4"/>
      <path d="M410 880 L362 1120 M790 880 L838 1120" stroke="${c.rib}" stroke-width="10"/>
      <path d="M316 1196 C460 1222 740 1222 884 1196 L888 1250 C760 1274 440 1274 312 1250 Z" fill="${c.rib}"/>
      <path d="M270 1130 L154 1110 L160 1050 L276 1070 Z" fill="${c.rib}"/><path d="M930 1130 L1046 1110 L1040 1050 L924 1070 Z" fill="${c.rib}"/>`,
    folds: ["M360 700 C400 820 380 960 400 1180", "M840 720 C800 840 820 1000 800 1180", "M230 700 C220 860 240 980 230 1080", "M970 700 C980 860 960 980 970 1080"],
  },
  cap: {
    body: "M318 860 C300 600 420 470 600 466 C780 470 900 600 882 860 Z M262 880 C380 840 820 840 938 880 C960 940 930 990 860 1000 C760 960 440 960 340 1000 C270 990 240 940 262 880 Z",
    details: (c) => `
      <path d="M600 470 L600 852" stroke="${c.seam}" stroke-width="3"/>
      <path d="M600 470 C520 520 450 640 430 856 M600 470 C680 520 750 640 770 856" fill="none" stroke="${c.seam}" stroke-width="3"/>
      <ellipse cx="600" cy="470" rx="22" ry="10" fill="${c.rib}"/>
      <path d="M262 880 C380 840 820 840 938 880" fill="none" stroke="${c.deep}" stroke-width="10" opacity="0.6"/>
      <path d="M300 930 C420 900 780 900 900 930" fill="none" stroke="${c.seam}" stroke-width="3"/>`,
    folds: ["M440 560 C420 640 410 720 420 840"],
  },
  shorts: {
    body: "M330 480 L870 480 L872 560 C900 760 930 980 948 1160 L640 1180 L604 760 L596 760 L560 1180 L252 1160 C270 980 300 760 328 560 Z",
    details: (c) => `
      <path d="M330 480 L870 480 L872 560 L328 560 Z" fill="${c.rib}"/>
      <path d="M338 520 L862 520" stroke="${c.seam}" stroke-width="3"/>
      <path d="M590 560 L572 650 M610 560 L628 650" stroke="${c.rib}" stroke-width="6" stroke-linecap="round"/>
      <path d="M600 560 L600 760" stroke="${c.seam}" stroke-width="3"/>
      <path d="M256 1120 L556 1140 M644 1140 L944 1120" stroke="${c.seam}" stroke-width="3"/>`,
    folds: ["M420 640 C440 800 420 960 440 1150", "M780 640 C760 800 780 960 760 1150"],
  },
};

function svg(shape, colour) {
  const c = COLOURS[colour];
  const s = SHAPES[shape];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 1200 1500">
  <defs>
    <radialGradient id="ground" cx="50%" cy="0%" r="110%" fx="50%" fy="0%">
      <stop offset="0" stop-color="#26272b"/><stop offset="0.48" stop-color="#17181b"/><stop offset="1" stop-color="#0d0d0f"/>
    </radialGradient>
    <linearGradient id="light" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c.lit}"/><stop offset="0.55" stop-color="${c.body}"/><stop offset="1" stop-color="${c.deep}"/>
    </linearGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="18"/></filter>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="30"/></filter>
    <filter id="weave"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.08 0"/></filter>
    <clipPath id="cut"><path d="${s.body}"/></clipPath>
  </defs>
  <rect width="1200" height="1500" fill="url(#ground)"/>
  <ellipse cx="600" cy="1300" rx="420" ry="40" fill="#000" opacity="0.55" filter="url(#shadow)"/>
  <path d="${s.body}" fill="url(#light)"/>
  <g clip-path="url(#cut)">
    ${s.folds.map((d) => `<path d="${d}" fill="none" stroke="${c.deep}" stroke-width="46" opacity="${c.fold}" filter="url(#soft)"/>`).join("")}
    ${s.folds.map((d) => `<path d="${d}" fill="none" stroke="${c.lit}" stroke-width="18" opacity="${c.fold * 0.6}" filter="url(#soft)" transform="translate(26 0)"/>`).join("")}
    <rect width="1200" height="1500" filter="url(#weave)"/>
    ${s.details(c)}
  </g>
</svg>`;
}

let n = 0;
const manifest = {};
for (const shape of Object.keys(SHAPES)) {
  for (const colour of Object.keys(COLOURS)) {
    const name = `${shape}-${colour}`;
    const photo = photoFor(name);
    const png = photo
      ? await sharp(photo).rotate().resize({ width: 1200, height: 1500, fit: "cover", position: "top" }).png().toBuffer()
      : await sharp(Buffer.from(svg(shape, colour))).png().toBuffer();
    for (const h of [750, 1500]) {
      const img = sharp(png).resize({ width: Math.round((h * 1200) / 1500) });
      await img.clone().avif({ quality: photo ? 55 : 60, effort: 5 }).toFile(`${OUT}/${name}-${h}.avif`);
      await img.clone().webp({ quality: 84 }).toFile(`${OUT}/${name}-${h}.webp`);
      n += 2;
    }
    manifest[name] = { v: crypto.createHash("sha1").update(png).digest("hex").slice(0, 8), photo: Boolean(photo) };
  }
}
fs.writeFileSync("src/data/apparel-bases.json", JSON.stringify(manifest, null, 2) + "\n");
console.log(`make-garment-bases: ${n} files in ${OUT}/, ${Object.values(manifest).filter((m) => m.photo).length} from photographs`);
