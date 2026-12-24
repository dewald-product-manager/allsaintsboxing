// Apparel. One range is out: Corner Culture, fifteen designs, each on a tee, hoodie, shorts and trousers in three cuts,
// in black and bone, for men and for women. The other ranges stay listed here, switched off, until their mockups are
// made. Shared by the site and the Worker (which prices orders from it). Prices are placeholders until confirmed.
//
// Every mockup is a finished photograph: one for each design, fit, garment, cut and colour (scripts/import-mockups.mjs,
// files in public/apparel/mockups/). Within a set the model, the garment and the light are the same for every design,
// so going from one design to the next changes only the print. The design artwork on its own (public/apparel/, from
// scripts/import-apparel.mjs) is used where the design is shown by itself: banners and the viewer's picker.
import { BASE } from "@/lib/base";
import designData from "./apparel-designs.json";
import mockData from "./apparel-mockups.json";

export type FitId = "men" | "women";
export type GarmentId = "tee" | "hoodie" | "shorts" | "trousers";
export type ColourId = "black" | "bone";

export type Cut = { id: string; label: string };
export type Garment = {
  id: GarmentId;
  label: string;
  plural: string;
  price: number;
  cuts: Cut[];
  /** Where the design is printed. */
  print: string;
};

const cut = (id: string): Cut => ({ id, label: id[0].toUpperCase() + id.slice(1) });

export const garments: Record<GarmentId, Garment> = {
  tee: { id: "tee", label: "Tee", plural: "Tees", price: 399, cuts: [cut("classic"), cut("oversized"), cut("performance")], print: "Front" },
  hoodie: { id: "hoodie", label: "Hoodie", plural: "Hoodies", price: 799, cuts: [cut("classic"), cut("oversized"), cut("training")], print: "Front" },
  shorts: { id: "shorts", label: "Shorts", plural: "Shorts", price: 449, cuts: [cut("boxing"), cut("casual"), cut("training")], print: "Leg" },
  trousers: { id: "trousers", label: "Trousers", plural: "Trousers", price: 699, cuts: [cut("joggers"), cut("straight"), cut("track")], print: "Thigh" },
};
export const garmentList = Object.values(garments);

export const fits: Record<FitId, { id: FitId; label: string; sizes: string[] }> = {
  men: { id: "men", label: "Men's", sizes: ["S", "M", "L", "XL", "XXL"] },
  women: { id: "women", label: "Women's", sizes: ["XS", "S", "M", "L", "XL"] },
};
export const fitList = Object.values(fits);

export const colours: Record<ColourId, { id: ColourId; label: string; swatch: string }> = {
  black: { id: "black", label: "Black", swatch: "#1c1c1f" },
  bone: { id: "bone", label: "Bone", swatch: "#e4ddcf" },
};

export type Range = {
  slug: string;
  name: string;
  /** The range's art direction, as a short label. */
  style: string;
  line: string;
  /** Out now. A range is switched on once its mockups are made. */
  live: boolean;
  /** A colour taken from the artwork, for the glow behind the range's designs. */
  tone: string;
  /** The designs on the range's banner, left to right (the middle one in front). */
  wall?: string[];
};

export const ranges: Range[] = [
  { slug: "corner-culture", name: "Corner Culture", style: "Editorial illustration", line: "Cut-paper portraits of what boxing teaches you.", live: true, tone: "#d8361f", wall: ["CC-05", "CC-02", "CC-09", "CC-06", "CC-10"] },
  { slug: "core", name: "All Saints Core", style: "Typography", line: "The training pillars, set in type. Quiet, exact, all gym.", live: false, tone: "#b8955a" },
  { slug: "street-revolution", name: "Street Revolution", style: "Graffiti streetwear", line: "Graffiti, grit and ambition. Boxing as street culture.", live: false, tone: "#d9246b" },
  { slug: "motion-theory", name: "Motion Theory", style: "Minimal athletic", line: "Clean lines and light feet. Movement, drawn simply.", live: false, tone: "#b4d334" },
  { slug: "everyday-fighters", name: "Everyday Fighters", style: "Monochrome realism", line: "Real people, real rounds. Training as part of life.", live: false, tone: "#e4621b" },
  { slug: "old-school-rituals", name: "Old School Rituals", style: "Vintage sporting", line: "The old rituals of the craft, printed like a fight programme.", live: false, tone: "#8c2a1c" },
  { slug: "immortal-rounds", name: "Immortal Rounds", style: "Collectible fight posters", line: "Fight-poster portraits for the rounds that last.", live: false, tone: "#c9a45c" },
];
export const rangeBySlug = (slug: string) => ranges.find((r) => r.slug === slug);
/** The ranges on show. */
export const liveRanges = ranges.filter((r) => r.live);

/** `ink`: the artwork is all light ink (for black garments) or all dark ink (for bone), measured on import. */
type Art = { file: string; r: number; v: string; ink?: "light" | "dark" } | null;
export type Design = {
  id: string;
  slug: string;
  name: string;
  range: string;
  held: boolean;
  art: { any?: Art; dark?: Art; light?: Art };
};

// The finished mockups each range has: its designs, the looks each fit comes in, and a version for the file names.
type MockSet = { v: string; designs: string[]; looks: Record<FitId, string[]> };
const mockSets = mockData as Record<string, MockSet>;

/** Every design in the collection, including those on clearance hold and in ranges not out yet. */
export const allDesigns = designData as Design[];
/** The designs on show: not on hold, in a range that's out, with their mockups made. */
export const designs = allDesigns.filter((d) => !d.held && rangeBySlug(d.range)?.live && mockSets[d.range]?.designs.includes(d.id));
export const designsIn = (range: string) => designs.filter((d) => d.range === range);
export const designBySlug = (range: string, slug: string) => designs.find((d) => d.range === range && d.slug === slug);
export const designById = (id: string) => designs.find((d) => d.id.toLowerCase() === id.toLowerCase());

/** The artwork on its own, for showing the design by itself. */
export function artFor(d: Design): Exclude<Art, null> | undefined {
  return (d.art.any ?? d.art.dark ?? d.art.light) || undefined;
}

export const designPath = (d: Design) => `/store/apparel/${d.range}/${d.slug}/`;
export const rangePath = (r: Range | string) => `/store/apparel/${typeof r === "string" ? r : r.slug}/`;
export const lowestPrice = Math.min(...garmentList.map((g) => g.price));

// ---------- Looks ----------
/** One way to wear a design: whose fit, which garment, which cut, which colour. */
export type Look = { fit: FitId; garment: GarmentId; cut: string; colour: ColourId };
export const DEFAULT_LOOK: Look = { fit: "men", garment: "tee", cut: "classic", colour: "black" };
export const lookKey = (l: Pick<Look, "garment" | "cut" | "colour">) => `${l.garment}-${l.cut}-${l.colour}`;

export const hasLook = (range: string, l: Look) => Boolean(mockSets[range]?.looks[l.fit]?.includes(lookKey(l)));
/** The colours a garment and cut come in for a fit. */
export const coloursFor = (range: string, l: Omit<Look, "colour">): ColourId[] =>
  (Object.keys(colours) as ColourId[]).filter((colour) => hasLook(range, { ...l, colour }));

/** The look closest to the one asked for that the range has: the same garment and cut in a colour it comes in, else
 *  the garment's first cut, else the first look of the fit. */
export function lookFor(range: string, want: Partial<Look> = {}): Look {
  const fit = want.fit && fits[want.fit] ? want.fit : DEFAULT_LOOK.fit;
  const garment = want.garment && garments[want.garment] ? want.garment : DEFAULT_LOOK.garment;
  const cuts = garments[garment].cuts.map((c) => c.id);
  const order = [want.cut, ...cuts].filter((c): c is string => Boolean(c) && cuts.includes(c as string));
  for (const c of order) {
    const options = coloursFor(range, { fit, garment, cut: c });
    if (options.length) return { fit, garment, cut: c, colour: want.colour && options.includes(want.colour) ? want.colour : options[0] };
  }
  const first = mockSets[range]?.looks[fit]?.[0]?.split("-");
  return first ? { fit, garment: first[0] as GarmentId, cut: first[1], colour: first[2] as ColourId } : DEFAULT_LOOK;
}

/** The look in an address (?fit=women&garment=hoodie&cut=oversized&colour=bone), and back. Defaults are left out. */
export function lookFromParams(range: string, p: URLSearchParams): Look {
  return lookFor(range, {
    fit: (p.get("fit") as FitId) ?? undefined,
    garment: (p.get("garment") as GarmentId) ?? undefined,
    cut: p.get("cut") ?? undefined,
    colour: (p.get("colour") as ColourId) ?? undefined,
  });
}
export function lookParams(l: Partial<Look>) {
  const p = new URLSearchParams();
  if (l.fit && l.fit !== DEFAULT_LOOK.fit) p.set("fit", l.fit);
  if (l.garment && l.garment !== DEFAULT_LOOK.garment) p.set("garment", l.garment);
  if (l.garment && l.cut && l.cut !== garments[l.garment].cuts[0].id) p.set("cut", l.cut);
  if (l.colour && l.colour !== DEFAULT_LOOK.colour) p.set("colour", l.colour);
  const qs = p.toString();
  return qs ? `?${qs}` : "";
}

// ---------- Image URLs ----------
// The version in each address changes with the photographs, so public/_headers lets browsers keep them for a year.
/** A design's mockup in a look: 600 or 1200 pixels wide, 4:5. AVIF, with a 600 WebP for browsers without it. */
export const mockSrc = (d: Design, l: Look, w: 600 | 1200 = 1200, ext: "avif" | "webp" = "avif") =>
  `${BASE}/apparel/mockups/${l.fit}/${lookKey(l)}/${d.id.toLowerCase()}-${w}.${ext}?v=${mockSets[d.range]?.v ?? "0"}`;
export const mockSet = (d: Design, l: Look) => `${mockSrc(d, l, 600)} 600w, ${mockSrc(d, l, 1200)} 1200w`;

/** A design's artwork, trimmed, on a transparent ground: 480 or 1000 pixels wide. */
export const artSrc = (a: { file: string; v: string }, w: 480 | 1000 = 1000, ext: "avif" | "webp" = "avif") => `${BASE}/apparel/${a.file}-${w}.${ext}?v=${a.v}`;
export const artSet = (a: { file: string; v: string }, ext: "avif" | "webp") => `${artSrc(a, 480, ext)} 480w, ${artSrc(a, 1000, ext)} 1000w`;

// ---------- Orders ----------
/** One sellable line: a design on a garment. Its key goes in the cart; the fit, cut, colour and size are the option. */
export const apparelSlug = (d: Design, g: GarmentId) => `ap-${d.id.toLowerCase()}-${g}`;
export function parseApparelSlug(slug: string) {
  const m = slug.match(/^ap-([a-z]{2,3}-\d{2})-(tee|hoodie|shorts|trousers)$/);
  if (!m) return undefined;
  const design = designById(m[1]);
  return design ? { design, garment: garments[m[2] as GarmentId] } : undefined;
}
const sizeId = (s: string) => s.toLowerCase().replace(/\s+/g, "-");
/** A cart line's option: "women-oversized-bone-m". */
export const optionId = (l: Look, size: string) => `${l.fit}-${l.cut}-${l.colour}-${sizeId(size)}`;
/** Every option a design comes in on a garment, as the cart and the Worker know them. */
export function optionsFor(d: Design, g: GarmentId) {
  return fitList.flatMap((f) =>
    garments[g].cuts.flatMap((c) =>
      coloursFor(d.range, { fit: f.id, garment: g, cut: c.id }).flatMap((colour) =>
        f.sizes.map((size) => ({
          id: optionId({ fit: f.id, garment: g, cut: c.id, colour }, size),
          label: `${f.label} ${c.label.toLowerCase()}, ${colours[colour].label.toLowerCase()}, ${size}`,
        })),
      ),
    ),
  );
}
/** The look a cart line's option shows. */
export function lookOfOption(range: string, g: GarmentId, option?: string): Look {
  const [fit, cutId, colour] = (option ?? "").split("-");
  return lookFor(range, { fit: fit as FitId, garment: g, cut: cutId, colour: colour as ColourId });
}
