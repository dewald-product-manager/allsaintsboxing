// Programme pages. Each one targets a search people in Pretoria actually make.
// TODO: coaches to review the session descriptions before launch.

export type Programme = {
  slug: string;
  path: string;
  name: string;
  /** Giant display words on the page and in the home list. */
  display: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  image: string;
  imageAlt: string;
  /** Portrait photo for the home page list, so it doesn't repeat the page's main photo. */
  indexImage: string;
  indexAlt: string;
  /** CSS object-position for the hero photo, to keep a face in frame. */
  imagePosition?: string;
  /** Optional pair of photos shown edge to edge after the introduction. */
  gallery?: { name: string; alt: string; position?: string }[];
  /** A second photo set beside the detail section. */
  detailImage: string;
  detailAlt: string;
  /** CSS object-position for the detail photo. */
  detailPosition?: string;
  summary: string;
  intro: string[];
  forWho: string[];
  session: { title: string; body: string }[];
  when: string[];
  priceNote: string;
  faqIds: number[];
};

export const programmes: Programme[] = [
  {
    slug: "classes",
    path: "/boxing-classes-pretoria/",
    name: "Boxing classes",
    display: "Classes",
    metaTitle: "Boxing Classes Pretoria, 04:30–20:30 Daily",
    metaDescription:
      "Pure boxing classes in Lynnwood, Pretoria East. Hourly from 04:30 to 20:30 every day, small booked classes, coached technique. Apply to train.",
    h1: "Boxing classes in Lynnwood, Pretoria",
    image: "classes-red-jab",
    imageAlt: "A woman in white gloves throwing a jab against a deep red wall, her other glove tight to her chin",
    imagePosition: "80% 40%",
    indexImage: "index-classes",
    indexAlt: "Two women working the heavy bags in a sunlit gym, one laughing between punches",
    detailImage: "classes-guard",
    detailAlt: "A woman in white gloves holding her guard against a red wall, sweat in her hair, the shadow of a fist on the wall beside her",
    summary: "Hourly classes from 04:30. Technique first, every round coached.",
    intro: [
      "All Saints is a boxing gym. Not a boxing-themed workout, not a circuit class with gloves on. We teach the sport: stance, footwork, defence, the jab and everything built on it.",
      "Classes run every hour from 04:30 until 20:30, seven days a week. Every class is booked and the numbers are capped, so the coach on the floor can see every member and correct every rep.",
    ],
    forWho: [
      "Complete beginners who want to learn properly from the first session",
      "People coming back to boxing after time away",
      "Fighters from other combat sports who want sharper hands",
      "Anyone who wants hard, honest conditioning with a skill attached",
    ],
    session: [
      { title: "Warm up", body: "Rope, mobility and shadow boxing to get your stance and feet under you." },
      { title: "Technique", body: "Punches, defence and footwork, drilled with a partner or on pads." },
      { title: "Rounds", body: "Bag and pad rounds on the clock, so the skill holds up when you're tired." },
      { title: "Conditioning", body: "Core and engine work that serves the boxing, not the other way round." },
    ],
    when: ["Open 04:30–20:30 every day", "Classes run hourly", "Booking essential, numbers capped"],
    priceNote: "From R650 a month for two classes a week.",
    faqIds: [0, 1, 6, 7],
  },
  {
    slug: "juniors",
    path: "/kids-boxing-pretoria/",
    name: "Juniors",
    display: "Juniors",
    metaTitle: "Kids & Junior Boxing Classes Pretoria East",
    metaDescription:
      "Junior boxing in Lynnwood, Pretoria East. Discipline, fitness and real technique for kids and teens, with parent or guardian consent. Apply online.",
    h1: "Kids and junior boxing in Pretoria East",
    image: "junior-vintage-gloves",
    imageAlt: "A young boy throwing a jab with an old pair of leather gloves slung round his neck, eyes on the camera",
    imagePosition: "50% 30%",
    indexImage: "index-juniors",
    indexAlt: "A boy in boxing gloves resting in the corner of the ring, looking out over the ropes, in black and white",
    gallery: [
      { name: "junior-ring-rest", alt: "A boy with a towel round his neck sitting against the ring post after training", position: "50% 35%" },
    ],
    detailImage: "junior-coach-guard",
    detailAlt: "A coach kneeling to show a girl in red hand wraps how to hold her guard",
    detailPosition: "55% 40%",
    summary: "Discipline, confidence and real technique for kids and teens.",
    intro: [
      "Boxing gives young people something few sports do: a clear standard, a coach who holds them to it, and a quiet confidence that comes from earning every step.",
      "Juniors learn the same fundamentals as our adults, coached at their level. Under-18s join with a parent or guardian's written consent, which is part of the online application.",
    ],
    forWho: [
      "Kids and teens who need an outlet with structure",
      "Young athletes who want footwork, timing and fitness for any sport",
      "Juniors who want to learn boxing properly and safely",
    ],
    session: [
      { title: "Respect first", body: "Listen, follow instructions, look after your partner. The gym rules apply to everyone." },
      { title: "Fundamentals", body: "Stance, guard, footwork and straight punches before anything fancy." },
      { title: "Fitness", body: "Skipping, movement and bodyweight strength suited to a growing body." },
      { title: "Earned progress", body: "Contact work only with a coach's approval and full protective gear." },
    ],
    when: ["Booking essential", "Parent or guardian consent required for under-18s"],
    priceNote: "Same plans as adults, from R650 a month.",
    faqIds: [4, 3, 7],
  },
  {
    slug: "women",
    path: "/womens-boxing-pretoria/",
    name: "Women",
    display: "Women",
    metaTitle: "Women's Boxing Classes Pretoria",
    metaDescription:
      "Women's boxing in Lynnwood, Pretoria. Real technique, coached properly, in small booked classes. No gimmicks, no pink-dumbbell workouts. Apply to train.",
    h1: "Women's boxing classes in Pretoria",
    image: "woman-ring-rest",
    imageAlt: "A woman in white gloves standing in the ring between rounds, head down, in a dark gym",
    imagePosition: "50% 35%",
    indexImage: "index-women",
    indexAlt: "A woman with long braids and wrapped hands leaning on the ring ropes, looking into the camera",
    gallery: [
      { name: "woman-ropes-wraps", alt: "A woman with wrapped hands leaning on the ring ropes, looking into the camera", position: "50% 30%" },
      { name: "women-pair-2", alt: "A woman in black gloves resting on the ring ropes between rounds", position: "50% 25%" },
    ],
    detailImage: "women-red-gloves",
    detailAlt: "A woman holding her guard in red gloves, sweat on her shoulders, a heavy bag in the dark behind her",
    detailPosition: "50% 24%",
    summary: "Same floor, same standard, coached with the same attention.",
    intro: [
      "Women train at All Saints for the same reason everyone else does: to learn to box. You get the same coaching, the same rounds and the same respect on the floor.",
      "Whether you want to get fit, learn to handle yourself, or eventually spar, the coaches start where you are and build from there. Classes are booked and capped, so nobody gets lost at the back.",
    ],
    forWho: [
      "Women who want real technique, not a dance class with gloves",
      "Anyone who wants to feel strong, sharp and capable",
      "Women working towards sparring or competition",
    ],
    session: [
      { title: "Technique", body: "Stance, footwork, punches and defence, taught properly from day one." },
      { title: "Pads and bags", body: "Rounds on the clock with a coach calling the work." },
      { title: "Strength", body: "Conditioning that builds power and keeps you injury-free." },
      { title: "Your pace", body: "Sparring is always voluntary and only with a coach's approval." },
    ],
    when: ["Hourly classes, 04:30–20:30 daily", "Booking essential"],
    priceNote: "From R650 a month for two classes a week.",
    faqIds: [0, 3, 5],
  },
  {
    slug: "private",
    path: "/private-boxing-coaching-pretoria/",
    name: "Private coaching",
    display: "Private",
    metaTitle: "Private Boxing Coach Pretoria, 1-on-1 & Small Group",
    metaDescription:
      "Private and small-group boxing coaching in Lynnwood, Pretoria. Packages from 4 to 16 sessions or an All Access Pass. 1-on-1 or groups of two to four.",
    h1: "Private boxing coaching in Lynnwood, Pretoria",
    image: "private-mirror-coach",
    imageAlt: "A coach calling the shots as a woman shadowboxes in front of the gym mirror",
    imagePosition: "100% 45%",
    indexImage: "index-private",
    indexAlt: "A boxer in blue gloves circling a red heavy bag in a warm, hazy gym",
    detailImage: "private-pads-coach",
    detailAlt: "A coach holding up the pads as a woman with a long braid throws a punch, in black and white",
    detailPosition: "40% 40%",
    summary: "One-on-one or groups of two to four. Packages, booked in advance.",
    intro: [
      "Private sessions are where the details get fixed: the dropped hand, the square stance, the habit you didn't know you had. A coach works on you and nothing else.",
      "Train one-on-one, or bring two or three people at your level and split a small-group package. Packages are once-off, billed when booked, and can be added to any membership.",
    ],
    forWho: [
      "Members who want faster progress on specific skills",
      "Fighters preparing for a bout",
      "Busy people who need sessions at set times",
      "Friends or partners who want to train together",
    ],
    session: [
      { title: "Assessment", body: "The coach watches you move and sets what to work on." },
      { title: "Focused drilling", body: "Pads and partner work built around your weak spots." },
      { title: "Fight IQ", body: "Ring craft, distance and reading an opponent." },
      { title: "Plan", body: "What to drill in your own time between sessions." },
    ],
    when: ["Booked in advance with your coach", "Packages billed once-off when booked"],
    priceNote: "From R1 200 per person for four small-group sessions.",
    faqIds: [1, 6],
  },
  {
    slug: "sparring",
    path: "/sparring/",
    name: "Sparring",
    display: "Sparring",
    metaTitle: "Sparring Fridays & Saturdays, Pretoria",
    metaDescription:
      "Supervised boxing sparring in Lynnwood, Pretoria every Friday and Saturday morning. Voluntary, coach-approved, protective gear compulsory.",
    h1: "Supervised sparring in Pretoria",
    image: "sparring-gloves-up",
    imageAlt: "A boxer smiling as he pulls on his gloves while two others work the pads behind him in a hazy gym, in black and white",
    imagePosition: "60% 50%",
    indexImage: "index-sparring",
    indexAlt: "Two boxers in headgear sparring under a single lamp, one landing a jab on the other's guard",
    detailImage: "sparring-headgear",
    detailAlt: "Two boxers working close in the ring, one in a green headguard and orange gloves covering up as the other leans in",
    detailPosition: "50% 27%",
    summary: "Fridays all day and Saturday mornings. Coach-approved, always supervised.",
    intro: [
      "Sparring is where boxing becomes real. At All Saints it is earned, not handed out: a coach decides when you're ready, and a coach is watching every round.",
      "Sessions run on Fridays throughout the day and on Saturday mornings. Sparring is always voluntary, and full protective gear is compulsory.",
    ],
    forWho: [
      "Members a coach has approved for contact",
      "Fighters preparing for amateur or professional bouts",
      "Experienced boxers who want controlled, technical rounds",
    ],
    session: [
      { title: "Approval", body: "Your coach clears you once your defence and control are ready." },
      { title: "Gear check", body: "Headgear, mouthguard, groin guard and sparring gloves. No exceptions." },
      { title: "Matched rounds", body: "Partners matched on size and level, with the intensity set by the coach." },
      { title: "Feedback", body: "What worked, what didn't, and what to drill next week." },
    ],
    when: ["Fridays, all day", "Saturday mornings", "Coach supervision on every round"],
    priceNote: "Included where your plan provides it.",
    faqIds: [3, 7],
  },
];

export const runs = {
  name: "Evening runs",
  display: "Runs",
  summary: "5 km and 10 km, every day at 18:00. Roadwork is part of boxing.",
  image: "runs-road",
  imageAlt: "Four runners in motion blur along a coastal road, dark against a low gold sun",
  indexImage: "index-runs",
  indexAlt: "A runner in full stride on a forest road, the trees streaking past",
};

export const programmeBySlug = (slug: string) => programmes.find((p) => p.slug === slug)!;

/** Every way in, for the programme index on the home page: the programmes, then the runs. */
export const waysIn = [
  ...programmes.map((p) => ({ key: p.slug, name: p.name, display: p.display, summary: p.summary, href: p.path, image: p.indexImage, imageAlt: p.indexAlt })),
  { key: "runs", name: runs.name, display: runs.display, summary: runs.summary, href: "/boxing-classes-pretoria/#runs", image: runs.indexImage, imageAlt: runs.indexAlt },
];

/**
 * The same list for the Train tab, with its own photos: the home page's index has supplied photos, the Train tab keeps
 * the set it had (public/images/train-*, from brand-source/photos/train-*).
 */
const trainPhotos: Record<string, [string, string]> = {
  classes: ["train-classes", "A woman in red wraps holding her guard in a dark gym"],
  juniors: ["train-juniors", "A young boxer in red gloves holding a proud guard"],
  women: ["train-women", "A woman with braided hair wrapping her hands"],
  private: ["train-private", "A red glove landing on a black focus mitt"],
  sparring: ["train-sparring", "Two boxers in headgear touching gloves, seen through the ropes"],
  runs: ["train-runs", "A lone runner in silhouette against teal mist"],
};
export const waysInTrain = waysIn.map((w) => (trainPhotos[w.key] ? { ...w, image: trainPhotos[w.key][0], imageAlt: trainPhotos[w.key][1] } : w));
