// Every fact on the site comes from this file, the programme data or the product catalog.
// Facts below were taken from the academy's own membership agreement and indemnity forms.
// Fields set to null are not public yet: components hide them until the academy supplies them.

export const site = {
  name: "All Saints Boxing Academy",
  shortName: "All Saints Boxing",
  // The address the site is reached at, for links shared off the site. A GitHub Pages build sets its own (pages.yml).
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://allsaintsboxing.co.za", // TODO: confirm the domain before launch
  registration: "2021/735803/07",
  locality: "Lynnwood",
  city: "Pretoria",
  region: "Gauteng",
  country: "ZA",
  // From the academy's Google Business Profile (checked 23 Dec 2026). They feed the footer, the contact page and the
  // Google listing markup. TODO: the academy to confirm the number takes WhatsApp messages.
  address: { street: "Xcelpark Building, 441 Rodericks Road", postalCode: "0081" } as null | { street: string; postalCode: string },
  phone: "061 491 4318" as null | string, // as shown
  tel: "+27614914318" as null | string, // as dialled, from anywhere
  whatsapp: "27614914318" as null | string, // digits only, country code first
  email: null as null | string,
  geo: { lat: -25.7640893, lng: 28.2685006 } as null | { lat: number; lng: number },
  // Opens the academy's own listing in Google Maps (directions, photos, reviews).
  maps: "https://www.google.com/maps/place/?q=place_id:ChIJKUCL-8BhlR4R2Q-EjWxnrkw" as null | string,
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/allsaints.boxing/" },
    { label: "TikTok", href: "https://www.tiktok.com/@allsaints.boxing" },
  ] as { label: string; href: string }[],
  // TODO: add each coach's full name, credentials (titles, record, years coaching) and a portrait file name.
  // The home page shows the coaches only once at least one portrait is supplied.
  coaches: [
    { name: "Coach Vusi", role: "Head coach", credentials: null as null | string, photo: "coach-vusi" as null | string },
    { name: "Coach Rayyaan", role: "Coach", credentials: null as null | string, photo: null as null | string },
  ],
  // TODO: copy the Google Business Profile rating and up to three reviews, word for word, with permission.
  // Both stay hidden until filled in. Never write or edit a review.
  google: null as null | { rating: number; count: number; href: string },
  reviews: [] as { quote: string; name: string }[],
  hours: { open: "04:30", close: "20:30", note: "Open every day. Classes run hourly." },
  runs: { time: "18:00", distances: ["5 km", "10 km"] },
  sparring: "Fridays (all day) and Saturday mornings",
  areasServed: [
    "Lynnwood",
    "Menlo Park",
    "Hatfield",
    "Brooklyn",
    "Faerie Glen",
    "Garsfontein",
    "Waterkloof",
    "Menlyn",
    "Moreleta Park",
  ],
} as const;

export type Plan = {
  id: "basic" | "intermediate" | "advanced";
  name: string;
  price: number;
  perWeek: number;
  line: string;
};

export const plans: Plan[] = [
  { id: "basic", name: "Basic", price: 650, perWeek: 2, line: "Build a routine with time to practise between sessions." },
  { id: "intermediate", name: "Intermediate", price: 850, perWeek: 3, line: "Practise the same skill across more rounds each week." },
  { id: "advanced", name: "Advanced", price: 1250, perWeek: 4, line: "Make boxing the main part of your training week." },
];

export type Package = { id: string; name: string; solo: number; group: number };

// Clause 3: private and small-group performance training. Once-off packages, billed when booked.
export const packages: Package[] = [
  { id: "4-days", name: "4 sessions", solo: 1800, group: 1200 },
  { id: "8-days", name: "8 sessions", solo: 3200, group: 1500 },
  { id: "12-days", name: "12 sessions", solo: 4200, group: 1950 },
  { id: "16-days", name: "16 sessions", solo: 4800, group: 2650 },
  { id: "all-access", name: "All Access Pass", solo: 5000, group: 3500 },
];

export const terms = {
  initialMonths: 12,
  noticeDays: "20 business days",
  payBy: "the 1st of each month",
  methods: ["Debit order", "EFT", "Cash"],
};

export const faqs: { q: string; a: string }[] = [
  {
    q: "Do I need boxing experience to apply?",
    a: "No. Your coach starts with your stance, guard and footwork. Tell us about any training you’ve done so we know where to begin.",
  },
  {
    q: "What does membership cost?",
    a: "Basic is R650 a month for two classes a week, Intermediate is R850 for three, and Advanced is R1 250 for four. Fees are paid monthly in advance, by debit order, EFT or cash.",
  },
  {
    q: "Is there a contract?",
    a: "Yes. Membership runs for an initial 12 months and then continues month to month. You can cancel at any time with 20 business days' written notice, in line with the Consumer Protection Act. A reasonable cancellation fee may apply during the first 12 months.",
  },
  {
    q: "Do I have to spar?",
    a: "No. Sparring is voluntary, always supervised, and only happens once a coach has approved you. It runs on Fridays and Saturday mornings, and protective gear is compulsory.",
  },
  {
    q: "Can children train?",
    a: "Yes. Anyone under 18 needs a parent or guardian to complete the consent section of the application.",
  },
  {
    q: "Can I pause my membership?",
    a: "You can apply in writing to freeze your membership for injury, illness, pregnancy or travel. Approved freeze periods don't count towards your 12 months.",
  },
  {
    q: "Do I need to book classes?",
    a: "Yes. Booking is essential and class sizes are limited. If you can't make a class, let us know in advance.",
  },
  {
    q: "What should I bring?",
    a: "Your own towel, clean training clothes and closed shoes. Wraps and gloves are recommended from day one, and you'll need full protective gear before you spar.",
  },
];

export const nav = [
  { href: "/boxing-classes-pretoria/", label: "Classes" },
  { href: "/membership/", label: "Membership" },
  { href: "/store/", label: "Store" },
  { href: "/about/", label: "About" },
  { href: "/contact/", label: "Contact" },
];

// Shown only once the fighter and the academy have both agreed to it.
export const fighterSpotlight = {
  enabled: true, // TODO: get consent from Nhlakanipho Phungula and the academy before launch
  name: "Nhlakanipho “Nipho” Phungula",
  division: "Professional super featherweight",
  goal: "A Gauteng title in 2027",
  story:
    "Nipho started karate at eight, moved through MMA, and found his way to boxing. He trains at All Saints under coaches Vusi and Rayyaan.",
  source: {
    label: "Read his story on EWN",
    href: "https://www.ewn.co.za/2026/12/11/chasing-an-extraordinary-life-how-nhlakanipho-phungula-is-fighting-his-way-to-the-top",
  },
};
