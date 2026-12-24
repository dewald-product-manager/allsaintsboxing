// Store catalog. Shared by the site and the Worker, which recomputes every order total from it.
import { designById, designPath, lookOfOption, lookParams, optionsFor, parseApparelSlug, rangeBySlug, type GarmentId } from "./apparel";
// TODO: every price, brand and photo here is a placeholder until the academy confirms stock.

export type Category = {
  slug: string;
  name: string;
  /** One line for the theme's banner. */
  line: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
  related?: string; // programme path this kit suits
  /** The light behind the theme's banner until its photograph exists. */
  tone?: string;
};

/** The store's four themes. Their slugs are the first part of every product's address. */
export const categories: Category[] = [
  {
    slug: "gear",
    name: "Gear",
    line: "Gloves, mitts and wraps",
    metaTitle: "Boxing Gloves, Mitts & Hand Wraps South Africa",
    metaDescription:
      "Training, sparring and junior boxing gloves, bag and focus mitts, hand wraps and skipping ropes, chosen by the coaches at All Saints Boxing, Pretoria. Collect in Lynnwood or have them couriered.",
    intro: "Gloves, mitts and wraps the coaches would put on their own hands.",
    related: "/boxing-classes-pretoria/",
    tone: "#d8361f",
  },
  {
    slug: "guards",
    name: "Guards",
    line: "Head, mouth and groin",
    metaTitle: "Boxing Headgear, Mouthguards & Groin Guards",
    metaDescription:
      "Sparring headgear, mouthguards and groin guards for boxing. Compulsory on sparring days at All Saints Boxing. Collect in Lynnwood, Pretoria, or have them couriered.",
    intro: "What protects you when the work gets real. Compulsory on sparring days.",
    related: "/sparring/",
    tone: "#5fa3a0",
  },
  {
    slug: "nutrition",
    name: "Nutrition",
    line: "Protein, creatine, pre-workout",
    metaTitle: "Supplements for Boxing Training",
    metaDescription: "Whey protein, creatine, pre-workout, electrolytes and BCAA for boxers. Collect at All Saints Boxing, Lynnwood, Pretoria.",
    intro: "The basics that support hard training. Nothing that promises miracles.",
    tone: "#c9a45c",
  },
  {
    slug: "apparel",
    name: "Apparel",
    line: "Round one: Corner Culture",
    metaTitle: "All Saints Boxing Apparel: Corner Culture Tees, Hoodies, Shorts & Trousers",
    metaDescription:
      "Corner Culture, the first All Saints apparel range: fifteen cut-paper boxing designs on tees, hoodies, shorts and trousers, men's and women's. Collect in Lynnwood, Pretoria, or have it couriered.",
    intro: "Round one of All Saints apparel: Corner Culture, fifteen designs on tees, hoodies, shorts and trousers, for men and women. More rounds to come.",
  },
];

/** What a product is, within its theme: the store's filters and the gear figure link to these. */
export const types: Record<string, { name: string; theme: string }> = {
  gloves: { name: "Gloves", theme: "gear" },
  mitts: { name: "Mitts", theme: "gear" },
  wraps: { name: "Wraps", theme: "gear" },
  rope: { name: "Ropes", theme: "gear" },
  headgear: { name: "Headgear", theme: "guards" },
  mouthguard: { name: "Mouthguards", theme: "guards" },
  groin: { name: "Groin guards", theme: "guards" },
  protein: { name: "Protein", theme: "nutrition" },
  creatine: { name: "Creatine", theme: "nutrition" },
  "pre-workout": { name: "Pre-workout", theme: "nutrition" },
  hydration: { name: "Hydration", theme: "nutrition" },
  amino: { name: "Amino acids", theme: "nutrition" },
  tee: { name: "Tees", theme: "apparel" },
  hoodie: { name: "Hoodies", theme: "apparel" },
  shorts: { name: "Shorts", theme: "apparel" },
  trousers: { name: "Trousers", theme: "apparel" },
};

export type Variant = { id: string; label: string };

export type Product = {
  slug: string;
  /** The theme (gear, guards, nutrition, apparel). */
  category: string;
  /** What it is within the theme, a key of `types`. */
  type: string;
  name: string;
  price: number;
  /** Image key from public/images (without -sm/-lg). Null shows a type-only placeholder. */
  image: string | null;
  imageAlt: string;
  short: string;
  description: string[];
  specs: [string, string][];
  variantLabel?: string;
  variants?: Variant[];
  isNew?: boolean;
  /** Apparel only: the design and garment the mockup shows. */
  mock?: { design: string; garment: GarmentId };
};

const oz = (...sizes: number[]) => sizes.map((s) => ({ id: `${s}oz`, label: `${s} oz` }));
const sizes = (...s: string[]) => s.map((x) => ({ id: x.toLowerCase(), label: x }));
const flavours = (...s: string[]) => s.map((x) => ({ id: x.toLowerCase().replace(/[^a-z0-9]+/g, "-"), label: x }));

export const products: Product[] = [
  {
    slug: "training-gloves",
    category: "gear",
    type: "gloves",
    name: "Training Gloves",
    price: 749,
    image: "gloves-yellow",
    imageAlt: "A boxer holding up a pair of yellow training gloves",
    short: "All-round gloves for bag, pads and drills.",
    description: [
      "Your everyday glove for classes: bag rounds, pad work and partner drills. Layered foam spreads the impact and a hook-and-loop strap gets you in and out between rounds.",
      "Not sure which weight? 12 oz suits most people for bag work. Go 14 oz or heavier if you're over 75 kg.",
    ],
    specs: [["Use", "Bag, pads, drills"], ["Closure", "Hook and loop"], ["Weights", "10–16 oz"]],
    variantLabel: "Weight",
    variants: oz(10, 12, 14, 16),
  },
  {
    slug: "sparring-gloves-16oz",
    category: "gear",
    type: "gloves",
    name: "Sparring Gloves 16oz",
    price: 949,
    image: "glove-yellow-blur",
    imageAlt: "Yellow sparring gloves held in guard",
    short: "Extra padding to look after your partner.",
    description: [
      "Sparring is about learning, not hurting your partner. These 16 oz gloves carry extra padding over the knuckles so you can work at pace on Fridays and Saturdays.",
      "Keep them for sparring only. Bag work compresses the foam and makes them harder.",
    ],
    specs: [["Use", "Sparring"], ["Weight", "16 oz"], ["Closure", "Hook and loop"]],
  },
  {
    slug: "junior-gloves",
    category: "gear",
    type: "gloves",
    name: "Junior Gloves",
    price: 499,
    image: "juniors-guard",
    imageAlt: "A young boxer holding black gloves in guard",
    short: "Lighter gloves sized for juniors.",
    description: [
      "Lighter gloves made for smaller hands, so juniors can keep a proper guard up for the whole class.",
    ],
    specs: [["Use", "Junior classes"], ["Weights", "6–8 oz"]],
    variantLabel: "Weight",
    variants: oz(6, 8),
  },
  {
    slug: "bag-mitts",
    category: "gear",
    type: "mitts",
    name: "Bag Mitts",
    price: 449,
    image: "bag-backlit",
    imageAlt: "A boxer throwing a punch at a heavy bag",
    short: "Thin, fast mitts for speed work on the bag.",
    description: ["Light mitts for fast bag rounds and conditioning. Wear wraps underneath."],
    specs: [["Use", "Bag work"], ["Sizes", "S/M, L/XL"]],
    variantLabel: "Size",
    variants: sizes("S/M", "L/XL"),
  },
  {
    slug: "hand-wraps",
    category: "gear",
    type: "wraps",
    name: "Hand Wraps 4.5m",
    price: 149,
    image: "shop-wraps",
    imageAlt: "Hands wrapped in red hand wraps on a gym floor",
    short: "Wrap up before every session. No exceptions.",
    description: [
      "4.5 metre semi-elastic wraps with a thumb loop and hook-and-loop closure. Long enough to protect the wrist and knuckles properly.",
      "Ask a coach to show you how to wrap on your first day.",
    ],
    specs: [["Length", "4.5 m"], ["Fabric", "Semi-elastic cotton blend"]],
    variantLabel: "Colour",
    variants: sizes("Black", "Red"),
  },
  {
    slug: "mouthguard",
    category: "guards",
    type: "mouthguard",
    name: "Mouthguard",
    price: 110,
    image: null,
    imageAlt: "Mouthguard",
    short: "Boil-and-bite fit. Compulsory for sparring.",
    description: ["A boil-and-bite mouthguard that moulds to your teeth. Comes with a ventilated case."],
    specs: [["Fit", "Boil and bite"], ["Sizes", "Adult, Junior"]],
    variantLabel: "Size",
    variants: sizes("Adult", "Junior"),
  },
  {
    slug: "headgear",
    category: "guards",
    type: "headgear",
    name: "Sparring Headgear",
    price: 849,
    image: "shop-headgear",
    imageAlt: "A boxer pulling on red headgear",
    short: "Cheek and forehead protection for sparring.",
    description: [
      "Padded headgear with cheek protection and an adjustable back. Compulsory on sparring days.",
    ],
    specs: [["Use", "Sparring"], ["Sizes", "M, L"]],
    variantLabel: "Size",
    variants: sizes("M", "L"),
  },
  {
    slug: "groin-guard",
    category: "guards",
    type: "groin",
    name: "Groin Guard",
    price: 499,
    image: null,
    imageAlt: "Groin guard",
    short: "Protection for sparring. Required kit.",
    description: ["A padded groin guard with an adjustable strap, worn under shorts for sparring."],
    specs: [["Use", "Sparring"], ["Sizes", "M, L"]],
    variantLabel: "Size",
    variants: sizes("M", "L"),
  },
  {
    slug: "speed-rope",
    category: "gear",
    type: "rope",
    name: "Speed Rope",
    price: 249,
    image: "shop-rope",
    imageAlt: "A speed rope held at a trainer's side",
    short: "Footwork and rhythm, every day.",
    description: ["A coated steel speed rope with bearings for fast, smooth turns. Adjustable length."],
    specs: [["Cable", "Coated steel"], ["Length", "Adjustable"]],
  },
  {
    slug: "focus-mitts",
    category: "gear",
    type: "mitts",
    name: "Focus Mitts",
    price: 699,
    image: "pads-brick",
    imageAlt: "A coach holding curved focus mitts",
    short: "Curved mitts for partner pad work.",
    description: ["Curved focus mitts for holding pads for a partner. Sold as a pair."],
    specs: [["Sold as", "Pair"]],
  },
  {
    slug: "whey-protein-2kg",
    category: "nutrition",
    type: "protein",
    name: "Whey Protein 2kg",
    price: 899,
    image: "product-whey-protein-2kg",
    imageAlt: "A black tub of All Saints whey protein, strawberry cream flavour",
    short: "Recovery after hard rounds.",
    description: ["Whey protein to help you hit your daily protein target. Mixes with water or milk."],
    specs: [["Size", "2 kg"], ["Use", "After training"]],
    variantLabel: "Flavour",
    variants: flavours("Strawberry Cream"),
    isNew: true,
  },
  {
    slug: "creatine-500g",
    category: "nutrition",
    type: "creatine",
    name: "Creatine Monohydrate 500g",
    price: 359,
    image: "product-creatine-500g",
    imageAlt: "A black pouch of All Saints creatine monohydrate, pineapple guava flavour",
    short: "Creatine monohydrate, pineapple guava.",
    description: ["Creatine monohydrate in a pineapple guava flavour. One scoop a day, mixed into water."],
    specs: [["Size", "500 g"], ["Flavour", "Pineapple guava"]],
    isNew: true,
  },
  {
    slug: "pre-workout",
    category: "nutrition",
    type: "pre-workout",
    name: "Pre-Workout",
    price: 549,
    image: "product-pre-workout",
    imageAlt: "A black tub of All Saints pre-workout, blood orange and yuzu flavour",
    short: "For the 04:30 class.",
    description: ["A pre-workout for early sessions. Check the label for caffeine content before use."],
    specs: [["Servings", "30"]],
    variantLabel: "Flavour",
    variants: flavours("Blood Orange + Yuzu", "Mango + Calamansi"),
    isNew: true,
  },
  {
    slug: "electrolytes",
    category: "nutrition",
    type: "hydration",
    name: "Electrolytes",
    price: 299,
    image: "product-electrolytes",
    imageAlt: "A black pouch of All Saints electrolytes, peach and lime salt flavour",
    short: "For Pretoria summers and long rounds.",
    description: ["Electrolyte drink mix to replace what you sweat out in a hot gym."],
    specs: [["Servings", "40"], ["Flavour", "Peach + lime salt"]],
    isNew: true,
  },
  {
    slug: "bcaa",
    category: "nutrition",
    type: "amino",
    name: "BCAA",
    price: 449,
    image: "product-bcaa",
    imageAlt: "A black tub of All Saints BCAA, dragonfruit and lychee flavour",
    short: "Amino acids to sip through long sessions.",
    description: ["A branched-chain amino acid blend in a dragonfruit and lychee flavour. Mix a scoop into your bottle."],
    specs: [["Flavour", "Dragonfruit + lychee"]],
    isNew: true,
  },
];

export const shipping = {
  collect: { id: "collect", label: "Collect at the gym", detail: "Lynnwood, Pretoria. We'll message you when it's ready.", price: 0 },
  courier: { id: "courier", label: "Courier", detail: "Door to door in South Africa, 2–4 working days.", price: 120 }, // TODO: confirm courier rate
} as const;

export type ShippingId = keyof typeof shipping;

/** A product by its cart key: a stocked product, or an apparel line (a design on a garment, see apparel.ts). */
export const productBySlug = (slug: string): Product | undefined => products.find((p) => p.slug === slug) ?? apparelProduct(slug);

/** An apparel line as a product: priced by its garment, with the fit, cut, colour and size as the option. */
function apparelProduct(slug: string): Product | undefined {
  const hit = parseApparelSlug(slug);
  if (!hit) return undefined;
  const { design, garment } = hit;
  const range = rangeBySlug(design.range);
  const variants = optionsFor(design, garment.id);
  return {
    slug,
    category: "apparel",
    type: garment.id,
    name: `${design.name} ${garment.label}`,
    price: garment.price,
    image: null,
    imageAlt: `${design.name} ${garment.label.toLowerCase()}`,
    short: range?.name ?? "",
    description: [],
    specs: [["Range", range?.name ?? ""], ["Print", garment.print]],
    variantLabel: "Size",
    variants,
    mock: { design: design.id, garment: garment.id },
  };
}

/** What the options come in, in a few words: "10–16 oz", "S–XXL", "Vanilla, Chocolate". */
export function variantSummary(p: Product) {
  const v = p.variants;
  if (!v?.length) return "";
  if (v.length > 2 && (p.variantLabel === "Weight" || p.variantLabel === "Size")) {
    const first = v[0].label, last = v[v.length - 1].label;
    // "10 oz" to "16 oz" reads as "10–16 oz".
    const unit = first.match(/\s(\S+)$/)?.[1];
    return unit && last.endsWith(unit) ? `${first.replace(` ${unit}`, "")}–${last}` : `${first}–${last}`;
  }
  return v.map((x) => x.label).join(", ");
}

// Kit that goes with each product: things you need alongside it, not alternatives to it.
const kit: Record<string, string[]> = {
  "training-gloves": ["hand-wraps", "mouthguard", "speed-rope"],
  "sparring-gloves-16oz": ["headgear", "mouthguard", "groin-guard"],
  "junior-gloves": ["hand-wraps", "mouthguard", "speed-rope"],
  "bag-mitts": ["hand-wraps", "speed-rope", "electrolytes"],
  "hand-wraps": ["training-gloves", "mouthguard", "speed-rope"],
  mouthguard: ["headgear", "sparring-gloves-16oz", "groin-guard"],
  headgear: ["sparring-gloves-16oz", "mouthguard", "groin-guard"],
  "groin-guard": ["headgear", "mouthguard", "sparring-gloves-16oz"],
  "speed-rope": ["electrolytes", "hand-wraps", "bag-mitts"],
  "focus-mitts": ["training-gloves", "hand-wraps", "speed-rope"],
  "whey-protein-2kg": ["creatine-500g", "electrolytes", "pre-workout"],
  "creatine-500g": ["whey-protein-2kg", "electrolytes", "pre-workout"],
  "pre-workout": ["electrolytes", "bcaa", "creatine-500g"],
  electrolytes: ["speed-rope", "whey-protein-2kg", "bcaa"],
  bcaa: ["electrolytes", "whey-protein-2kg", "pre-workout"],
};
export const completeTheKit = (p: Product) =>
  (kit[p.slug] ?? []).map(productBySlug).filter((x): x is Product => Boolean(x));
export const categoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);
/** A product's page. An apparel line opens the viewer on its garment, and on the exact look when its option is known. */
export const productPath = (p: Product, variant?: string) => {
  if (p.mock) {
    const d = designById(p.mock.design);
    if (d) return `${designPath(d)}${lookParams(variant ? lookOfOption(d.range, p.mock.garment, variant) : { garment: p.mock.garment })}`;
  }
  return `/store/${p.category}/${p.slug}/`;
};
/** Stocked products of a theme, or of one type. */
export const productsIn = (theme: string, type?: string) => products.filter((p) => p.category === theme && (!type || p.type === type));
export const typesIn = (theme: string) => Object.entries(types).filter(([, t]) => t.theme === theme).map(([id, t]) => ({ id, ...t }));
