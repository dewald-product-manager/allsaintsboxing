// Builds every icon the site and a future mobile app need.
//   Browser tabs (favicon.ico, icon.png): the side rail's star exactly (src/components/Star.tsx): its points, its
//     gold (--color-gold) line at the same weight with sharp tips, black inside, and a thin black edge outside the
//     line so it holds its shape on light and dark tabs alike.
//   Home screens, installed apps and app stores: the logo's gold star in its bevelled 3D gold (its own face, bevel
//     and side gradients and shadow), sized to the largest its frame allows: edge to edge where nothing is cropped,
//     inside the safe zone where a device masks the icon. Icons with a ground sit on the site's ink under a faint
//     spotlight.
//
// Website (served):
//   src/app/favicon.ico            16, 32, 48 px browser tab icons: the rail star, on transparency
//   src/app/icon.png               512 px rail star on transparency (high-density tabs, bookmarks)
//   src/app/apple-icon.png         180 px iPhone/iPad home screen, inside iOS's rounded corners
//   public/icons/icon-*.png        192 and 512 px installed-app icons ("any"), on transparency
//   public/icons/maskable-*.png    192 and 512 px Android installed-app icons, inside the 80% safe circle
// Mobile app store files (not served, in app-icons/):
//   ios-app-store-1024.png         App Store icon: opaque, square corners (iOS rounds them)
//   android-play-store-512.png     Google Play listing icon: opaque (Play rounds the corners)
//   android-adaptive-foreground-432.png / -monochrome-432.png   adaptive icon layers, background colour #0a0a0b
//
// Usage: node scripts/build-icons.mjs   (also run by scripts/process-logo.mjs)
import sharp from "sharp";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const INK = "#0a0a0b"; // the site's background, --color-ink
const EDGE = "#25190e"; // the logo's darkest gold stop: an outline that keeps small stars crisp on white tabs
const SS = 4; // supersampling

// The logo's own gold gradients and soft shadow, lifted from its vector so the star matches it exactly.
const logo = await readFile("brand-source/all-saints-boxing-3d-vector-transparent.svg", "utf8");
const defOf = (id) => {
  const at = logo.indexOf(`id="${id}"`);
  const start = logo.lastIndexOf("<", at), tag = logo.slice(start + 1, logo.indexOf(" ", start));
  const close = `</${tag}>`;
  return logo.slice(start, logo.indexOf(close, at) + close.length);
};
const LOGO_DEFS = ["gold-face", "gold-bevel", "gold-side"].map(defOf).join("");

// A regular five-pointed star of radius 1 around the origin, point up: tips at radius 1, inner corners at
// 0.382 (the pentagram's own proportion). Width 1.902, height 1.809; the arms' top edge sits at y = -0.309.
const tip = (k, r) => [r * Math.cos(((-90 + 36 * k) * Math.PI) / 180), r * Math.sin(((-90 + 36 * k) * Math.PI) / 180)];
const OUTER = Array.from({ length: 10 }, (_, k) => tip(k, k % 2 ? 0.382 : 1));
const BOX = { left: -Math.cos(Math.PI / 10), right: Math.cos(Math.PI / 10), top: -1, bottom: Math.cos(Math.PI / 5) };
const ARM_TOP = -Math.sin(Math.PI / 10);

/** The polygon moved inwards by `t` on every edge (mitred corners): the open star's centre. */
function inset(poly, t) {
  const n = poly.length, lines = [];
  for (let i = 0; i < n; i++) {
    const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % n];
    const len = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / len, ny = (x2 - x1) / len; // inward for this winding
    lines.push([x1 + nx * t, y1 + ny * t, x2 - x1, y2 - y1]);
  }
  return lines.map((b, i) => {
    const a = lines[(i + n - 1) % n];
    const d = a[2] * b[3] - a[3] * b[2], s = ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / d;
    return [a[0] + a[2] * s, a[1] + a[3] * s];
  });
}

const path = (poly, cx, cy, R) => `M${poly.map(([x, y]) => `${(cx + x * R).toFixed(2)} ${(cy + y * R).toFixed(2)}`).join(" L")}Z`;

/**
 * Places the star (radius R, centre cx, cy, in px) in a frame of `size` px:
 *   square(margin)          edge to edge, `margin` px clear of each side; small sizes snap the arms to the pixel grid
 *   rounded(inset, radius)  inside a rounded tile (iOS, Google Play), `inset` × size clear of its edge
 *   circle(radius)          a masked icon's safe circle (× size), tips on the circle
 * `extra` (× R) reserves room right and below for the 3D star's side and shadow.
 */
function place(size, frame, extra) {
  if (frame.kind === "circle") {
    const R = (frame.radius * size) / (1 + extra);
    return { R, cx: size / 2, cy: size / 2 + 0.06 * R }; // optically centred: the star's mass sits low
  }
  const fits = (R) => {
    const cx = size / 2 - ((BOX.left + BOX.right) / 2 + extra / 2) * R, cy = size / 2 - ((BOX.top + BOX.bottom) / 2 + extra / 2) * R;
    const pts = OUTER.flatMap(([x, y]) => [[cx + x * R, cy + y * R], [cx + (x + extra) * R, cy + (y + extra) * R]]);
    if (frame.kind === "square") return pts.every(([x, y]) => x >= frame.margin && y >= frame.margin && x <= size - frame.margin && y <= size - frame.margin) && { R, cx, cy };
    const lo = frame.inset * size, hi = size - lo, r = Math.max(0, (frame.radius - frame.inset) * size);
    const inside = ([x, y]) => x >= lo && y >= lo && x <= hi && y <= hi
      && Math.hypot(Math.max(lo + r - x, x - (hi - r), 0), Math.max(lo + r - y, y - (hi - r), 0)) <= r;
    return pts.every(inside) && { R, cx, cy };
  };
  let a = 0, b = size;
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (fits(m)) a = m; else b = m; }
  const p = fits(a);
  // Tiny icons: land the arms' long top edge exactly on a pixel boundary so it renders as one crisp line.
  if (frame.kind === "square" && size <= 48) p.cy += Math.round(p.cy + ARM_TOP * p.R) - (p.cy + ARM_TOP * p.R);
  return p;
}

/** Renders one icon as an SVG at `size` px (drawn at SS× and scaled down). */
function svg(size, frame, { style, ground = false }) {
  const depth = style === "3d" ? 0.035 : 0; // the side's depth, × R
  const shadow = style === "3d" ? 0.05 : 0;
  const { R, cx, cy } = place(size, frame, depth + shadow);
  // The open star's line weight, × R. Thickening the line shrinks the centre's points about 3× as fast, so
  // small sizes get a heavier line (to hold a pixel or two) and still keep the centre open.
  const stroke = style === "solid" ? 0 : style === "open" ? (size <= 32 ? 0.17 : 0.15) : 0.13;
  const shape = stroke ? `${path(OUTER, cx, cy, R)} ${path(inset(OUTER, stroke), cx, cy, R)}` : path(OUTER, cx, cy, R);
  const W = size * SS;
  let body = "";
  if (ground) {
    body += `<rect width="${size}" height="${size}" fill="${INK}"/>`
      + `<rect width="${size}" height="${size}" fill="url(#spot)"/>`;
  }
  if (style === "mono") {
    body += `<path d="${shape}" fill="#fff" fill-rule="evenodd"/>`;
  } else if (style === "3d") {
    // As in the logo: a blurred shadow, a stack of side copies stepping down-right, then the face and its bevel.
    const steps = 8, sx = depth * R * 0.64, sy = depth * R;
    body += `<g fill-rule="evenodd" stroke-linejoin="round">`
      + `<path d="${shape}" transform="translate(${shadow * R * 0.6} ${shadow * R})" fill="#000" opacity=".6" filter="url(#shadow-s)"/>`;
    for (let k = steps; k >= 1; k--) {
      body += `<path d="${shape}" transform="translate(${(sx * k) / steps} ${(sy * k) / steps})" fill="url(#gold-side)" stroke="url(#gold-side)" stroke-width="${R * 0.004}"/>`;
    }
    body += `<path d="${shape}" fill="url(#gold-face)" stroke="url(#gold-bevel)" stroke-width="${R * 0.012}"/>`
      + `<path d="${shape}" fill="none" stroke="url(#gold-bevel)" stroke-width="${R * 0.004}"/></g>`;
  } else {
    // Small sizes: a clean two-tone gold face (light from above, as on the logo) and a dark outline.
    const line = size <= 16 ? 0.55 : 0.7;
    body += `<path d="${shape}" fill="url(#flat)" fill-rule="evenodd" stroke="${EDGE}" stroke-width="${line}" stroke-linejoin="miter" stroke-miterlimit="10" paint-order="stroke"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}" viewBox="0 0 ${size} ${size}"><defs>${LOGO_DEFS}`
    + `<filter id="shadow-s" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="${(R * 0.025).toFixed(2)}"/></filter>`
    + `<linearGradient id="flat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdf8a"/><stop offset=".5" stop-color="#e7b44e"/><stop offset="1" stop-color="#b47a29"/></linearGradient>`
    + `<radialGradient id="spot" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#26221b"/><stop offset=".55" stop-color="#141312"/><stop offset="1" stop-color="${INK}" stop-opacity="0"/></radialGradient>`
    + `</defs>${body}</svg>`;
}

// The side rail's star (src/components/Star.tsx): a 24-unit box, the line 2.2 units wide, mitred corners.
const RAIL = [[12, 1.6], [14.6, 8.6], [22.4, 8.6], [16.1, 13.3], [18.5, 20.9], [12, 16.4], [5.5, 20.9], [7.9, 13.3], [1.6, 8.6], [9.4, 8.6]];
const RAIL_LINE = 2.2;
const RAIL_GOLD = "#c9a45c"; // --color-gold
const RAIL_ARM_TOP = 8.6; // the arms' long top edge, before the line's half-width

/** The rail star at `size` px: a thin black edge, the gold line, black inside. Drawn whole, tips included. */
function railSvg(size) {
  const half = RAIL_LINE / 2;
  // The black edge: a hair at tab sizes, scaling up with the icon.
  const edgePx = Math.max(0.6, size * 0.016);
  // Fit: the outermost outline (line plus edge) touches the frame. Its width in star units depends on the scale,
  // so settle it in a few rounds.
  let k = size / 24, shape;
  for (let i = 0; i < 6; i++) {
    shape = inset(RAIL, -(half + edgePx / k));
    const xs = shape.map((q) => q[0]), ys = shape.map((q) => q[1]);
    k = (size - 0.2) / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  }
  const xs = shape.map((q) => q[0]), ys = shape.map((q) => q[1]);
  let ox = size / 2 - ((Math.min(...xs) + Math.max(...xs)) / 2) * k, oy = size / 2 - ((Math.min(...ys) + Math.max(...ys)) / 2) * k;
  // Tab sizes: land the gold line's top edge on the arms on a pixel boundary, so it is one crisp line.
  if (size <= 48) { const y = oy + (RAIL_ARM_TOP - half) * k; oy += Math.round(y) - y; }
  const d = (poly) => `M${poly.map(([x, y]) => `${(ox + x * k).toFixed(3)} ${(oy + y * k).toFixed(3)}`).join(" L")}Z`;
  const ring = `${d(inset(RAIL, -half))} ${d(inset(RAIL, half))}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size * SS}" height="${size * SS}" viewBox="0 0 ${size} ${size}">`
    + `<path d="${d(shape)}" fill="${INK}"/><path d="${ring}" fill="${RAIL_GOLD}" fill-rule="evenodd"/></svg>`;
}

const railPng = (size) => sharp(Buffer.from(railSvg(size))).resize(size, size, { kernel: "lanczos3" })
  .png({ palette: size >= 128, quality: 90, compressionLevel: 9, effort: 10 }).toBuffer();

/** PNG at `size` px. Icons of 128 px and up use a 256-colour palette: invisible here, and about half the bytes. */
async function png(size, frame, options) {
  const img = sharp(Buffer.from(svg(size, frame, options))).resize(size, size, { kernel: "lanczos3" });
  return img.png({ palette: size >= 128, quality: 90, compressionLevel: 9, effort: 10 }).toBuffer();
}

export async function buildIcons() {
  await mkdir("public/icons", { recursive: true });
  await mkdir("app-icons", { recursive: true });
  const square = (margin) => ({ kind: "square", margin });
  const ios = { kind: "rounded", inset: 0.11, radius: 0.2237 }; // iOS rounds 22.37% of the side
  const play = { kind: "rounded", inset: 0.11, radius: 0.2 }; // Google Play rounds listing icons by 20%
  const maskable = { kind: "circle", radius: 0.38 }; // W3C maskable safe zone: a circle of 80% diameter
  const adaptive = { kind: "circle", radius: 0.3 }; // Android adaptive icons: 66 dp safe circle in 108 dp

  // Browser tabs: the rail star, edge to edge.
  const tabs = [[16], [32], [48]];
  const pngs = await Promise.all(tabs.map(([n]) => railPng(n)));
  const ico = Buffer.alloc(6 + 16 * tabs.length);
  ico.writeUInt16LE(0, 0); ico.writeUInt16LE(1, 2); ico.writeUInt16LE(tabs.length, 4);
  let offset = ico.length;
  tabs.forEach(([n], i) => {
    const e = 6 + 16 * i;
    ico.writeUInt8(n, e); ico.writeUInt8(n, e + 1); ico.writeUInt16LE(1, e + 4); ico.writeUInt16LE(32, e + 6);
    ico.writeUInt32LE(pngs[i].length, e + 8); ico.writeUInt32LE(offset, e + 12);
    offset += pngs[i].length;
  });
  await writeFile("src/app/favicon.ico", Buffer.concat([ico, ...pngs]));
  await writeFile("src/app/icon.png", await railPng(512));

  // Home screens and installed apps.
  await writeFile("src/app/apple-icon.png", await png(180, ios, { style: "3d", ground: true }));
  for (const n of [192, 512]) {
    await writeFile(`public/icons/icon-${n}.png`, await png(n, square(n * 0.02), { style: "3d" }));
    await writeFile(`public/icons/maskable-${n}.png`, await png(n, maskable, { style: "3d", ground: true }));
  }

  // Mobile app store files.
  await writeFile("app-icons/ios-app-store-1024.png", await png(1024, ios, { style: "3d", ground: true }));
  await writeFile("app-icons/android-play-store-512.png", await png(512, play, { style: "3d", ground: true }));
  await writeFile("app-icons/android-adaptive-foreground-432.png", await png(432, adaptive, { style: "3d" }));
  await writeFile("app-icons/android-adaptive-monochrome-432.png", await png(432, adaptive, { style: "mono" }));
  console.log("icons: rail star (tabs), 3D star (apps)");
}

if (process.argv[1]?.endsWith("build-icons.mjs")) await buildIcons();
