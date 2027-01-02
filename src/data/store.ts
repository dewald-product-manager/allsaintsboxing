// What the store's pages, filters and search are built from: every stocked product and every apparel design, as one
// list of items with the same fields, so one set of filters works across all of them.
import { designPath, designs, fitList, garmentList, lowestPrice, rangeBySlug, ranges, type Design, type FitId, type GarmentId } from "./apparel";
import { categories, productPath, products, types, type Product } from "./products";

export type StoreItem = {
  key: string;
  theme: string;
  /** A key of `types`. An apparel design comes on every garment, so it has them all. */
  types: string[];
  range?: string;
  /** Apparel: the fits it's made in (men's, women's). */
  fits?: FitId[];
  name: string;
  /** What a card says under the name: the range, or what the product comes in. */
  price: number;
  href: string;
  /** Order on the page when nothing else is chosen ("Featured"): the store's own order. */
  rank: number;
  isNew?: boolean;
  /** Lower-case words to search. */
  words: string;
} & ({ kind: "product"; product: Product } | { kind: "design"; design: string; fit: FitId });

export const items: StoreItem[] = [
  ...products.map(
    (p, i): StoreItem => ({
      kind: "product",
      key: p.slug,
      theme: p.category,
      types: [p.type],
      name: p.name,
      price: p.price,
      href: productPath(p),
      rank: i,
      isNew: p.isNew,
      product: p,
      words: [p.name, p.short, types[p.type]?.name, categories.find((c) => c.slug === p.category)?.name,
        ...(p.variants ?? []).map((v) => v.label), p.category === "nutrition" ? "supplements" : "boxing",
        p.type === "rope" ? "skipping jump" : "", p.type === "groin" ? "groinguard" : "",
        p.slug === "junior-gloves" ? "kids children" : "",
      ].join(" ").toLowerCase(),
    }),
  ),
  ...designs.map((d, i): StoreItem => designItem(d, i)),
];

/** A design as a store item. Its card shows it on a man or a woman in turn down the list, so a grid shows both fits
 *  (Dads That Box falls to a man, Moms That Box to a woman). */
function designItem(d: Design, i: number): StoreItem {
  const range = rangeBySlug(d.range);
  return {
    kind: "design",
    key: d.id,
    theme: "apparel",
    types: garmentList.map((g) => g.id),
    range: d.range,
    fits: fitList.map((f) => f.id),
    name: d.name,
    price: lowestPrice,
    href: designPath(d),
    rank: 100 + i,
    design: d.id,
    fit: i % 2 ? "women" : "men",
    words: [d.name, range?.name, range?.style, "boxing apparel clothing tees shirts hoodies shorts trousers joggers pants men mens women womens"].join(" ").toLowerCase(),
  };
}

export const itemsIn = (theme: string) => items.filter((i) => i.theme === theme);
export const designItemsIn = (range: string) => items.filter((i) => i.range === range);
/** The designs on a range's banner, in the range's chosen order, else its first five. */
export function wallOf(range: string) {
  const list = designItemsIn(range);
  const picked = (rangeBySlug(range)?.wall ?? []).map((id) => list.find((i) => i.key === id)).filter((i): i is StoreItem => Boolean(i));
  return picked.length ? picked : list.slice(0, 5);
}

/** The few items a theme's banner shows first: the store's order, one of each type before a second of any. */
export function topOf(list: StoreItem[], n = 8) {
  const seen = new Map<string, number>();
  return [...list]
    .map((it) => {
      const t = it.types[0];
      const k = seen.get(t) ?? 0;
      seen.set(t, k + 1);
      return { it, k };
    })
    .sort((a, b) => a.k - b.k || a.it.rank - b.it.rank)
    .slice(0, n)
    .map((x) => x.it);
}

/**
 * "Similar products" for the foot of a page: things of the same kind first, then the same theme, then whatever goes
 * with it from the next theme along, never the item itself or anything already listed above it.
 */
export function similarTo(at: { theme?: string; type?: string; range?: string; except?: string[] }, n = 10): StoreItem[] {
  const out: StoreItem[] = [];
  const skip = new Set(at.except ?? []);
  const take = (list: StoreItem[]) => {
    for (const it of list) {
      if (skip.has(it.key) || out.length >= n) continue;
      skip.add(it.key);
      out.push(it);
    }
  };
  if (at.range) take(designItemsIn(at.range));
  if (at.type) take(items.filter((i) => i.types[0] === at.type && i.theme !== "apparel"));
  if (at.theme) take(topOf(itemsIn(at.theme), n));
  // Then one from each of the other themes in turn, so the row widens the choice instead of repeating it.
  const others = ["gear", "guards", "apparel", "nutrition"].filter((t) => t !== at.theme).map((t) => topOf(itemsIn(t), n));
  for (let k = 0; out.length < n && k < n; k++) for (const list of others) if (list[k]) take([list[k]]);
  return out;
}

export const priceBands = [
  { id: "u300", label: "Under R300", min: 0, max: 299 },
  { id: "300-500", label: "R300 to R500", min: 300, max: 500 },
  { id: "500-800", label: "R501 to R800", min: 501, max: 800 },
  { id: "o800", label: "Over R800", min: 801, max: Infinity },
];

export const sorts = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price, low to high" },
  { id: "price-desc", label: "Price, high to low" },
  { id: "name", label: "Name, A to Z" },
];

/**
 * The gear figure's tap areas, as percentages of the figure (3:4). Mitts and ropes aren't worn, so they're listed
 * beside it. `side` says which side of the point the label sits. If the photo is re-cut
 * (brand-source/originals/gear-figure-process.mjs), move each point with it.
 */
export const gearSpots: { type: string; label: string; x: number; y: number; side: "left" | "right" }[] = [
  // Placed on public/images/gear-figure (percent of its width and height): each point on the piece itself, its label
  // out over the dark ground or the shorts, clear of the gloves.
  { type: "headgear", label: "Headgear", x: 57.3, y: 14.3, side: "right" },
  { type: "mouthguard", label: "Mouthguard", x: 50, y: 23.6, side: "left" },
  { type: "gloves", label: "Gloves", x: 75.7, y: 76.7, side: "right" },
  { type: "wraps", label: "Wraps", x: 24.1, y: 65.6, side: "left" },
  { type: "groin", label: "Groin guard", x: 50, y: 66.5, side: "right" },
];
export const typePath = (type: string) => `/store/${types[type]?.theme ?? "gear"}/?type=${type}`;

export { ranges };
export type { GarmentId };

/** What the store bar needs: the themes with how many they hold, and a slim index to search as you type. */
export function storeBar() {
  const themes = categories.map((c) => ({ slug: c.slug, name: c.name, n: itemsIn(c.slug).length }));
  const hits = items.map((i) => ({
    name: i.name,
    href: i.href,
    design: i.kind === "design",
    sub: i.kind === "design" ? (rangeBySlug(i.range!)?.name ?? "Apparel") : (types[i.types[0]]?.name ?? ""),
    words: i.words,
  }));
  return { themes, hits };
}

export type Facet = "theme" | "type" | "range" | "fit" | "price";

/** Filter options, from the items a list holds (an option nothing in the list has isn't offered). */
export function optionsFor(list: StoreItem[], facets: Facet[]) {
  const has = (f: (i: StoreItem) => boolean) => list.some(f);
  const o: Partial<Record<Facet, { id: string; label: string }[]>> = {};
  for (const f of facets) {
    if (f === "theme") o.theme = categories.filter((c) => has((i) => i.theme === c.slug)).map((c) => ({ id: c.slug, label: c.name }));
    if (f === "type") o.type = Object.entries(types).filter(([id]) => has((i) => i.types.includes(id))).map(([id, t]) => ({ id, label: t.name }));
    if (f === "range") o.range = ranges.filter((r) => has((i) => i.range === r.slug)).map((r) => ({ id: r.slug, label: r.name }));
    if (f === "fit") o.fit = fitList.filter((x) => has((i) => Boolean(i.fits?.includes(x.id)))).map((x) => ({ id: x.id, label: x.label }));
    if (f === "price") o.price = priceBands.filter((b) => has((i) => i.price >= b.min && i.price <= b.max)).map((b) => ({ id: b.id, label: b.label }));
  }
  return o;
}

/** Apparel's quick filters: each garment, then each fit, shown on a design in that garment or fit. */
export function quickApparel(list: StoreItem[]) {
  const first = list.find((i) => i.kind === "design");
  if (!first) return [];
  return [
    ...garmentList.map((g) => ({ facet: "type" as const, id: g.id, label: g.plural, item: first })),
    ...fitList.map((f) => ({ facet: "fit" as const, id: f.id, label: f.label, item: list.find((i) => i.kind === "design" && i.fit === f.id) ?? first })),
  ];
}

/** Quick filters by kind, each shown with the first item of that kind. */
export function quickTypes(list: StoreItem[]) {
  return Object.entries(types)
    .map(([id, t]) => ({ facet: "type" as const, id, label: t.name, item: list.find((i) => i.types.includes(id)) }))
    .filter((q) => q.item);
}
