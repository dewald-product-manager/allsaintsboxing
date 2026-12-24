import { Img } from "./Img";

type Shot = { image: string; alt: string; pos: string; title: string; body: string; aspect: string; span: string; offset: string; speed: number };

// The academy's own phone photos, given one cinematic monochrome grade and enlarged 2x by scripts/grade-room.mjs
// (originals in brand-source/photos/real-originals). Still shown modestly: three across, clean edges, staggered.
const SHOTS: Shot[] = [
  {
    image: "real-ring",
    alt: "Two members working in the ring at All Saints",
    pos: "50% 40%",
    title: "The ring",
    body: "Where the work gets tested. Pads, rounds and supervised sparring.",
    aspect: "aspect-[3/4]",
    span: "lg:col-span-3",
    offset: "lg:mt-24",
    speed: 1.4,
  },
  {
    image: "real-class",
    alt: "A class shadow boxing together on the gym floor",
    pos: "50% 50%",
    title: "The floor",
    body: "Every class booked, every class capped, so the coach sees every member.",
    aspect: "aspect-[4/3]",
    span: "lg:col-span-6",
    offset: "",
    speed: 0.6,
  },
  {
    image: "real-sparring",
    alt: "Two members sparring in black and white",
    pos: "50% 30%",
    title: "Fridays",
    body: "Sparring all day Fridays and Saturday mornings, when your coach says you're ready.",
    aspect: "aspect-[3/4]",
    span: "lg:col-span-3",
    offset: "lg:mt-48",
    speed: 1,
  },
];

/** The real gym: the academy's own photographs, three across, with their captions. */
export function RoomSequence() {
  return (
    <section className="cv-auto shell py-20 lg:py-40 [contain-intrinsic-size:auto_1800px]" aria-labelledby="room-title">
      <div className="grid gap-6 pb-16 lg:grid-cols-12 lg:items-end lg:gap-8 lg:pb-20">
        <h2 id="room-title" className="display display-xl lg:col-span-6" data-reveal suppressHydrationWarning>
          The room
        </h2>
        <p className="max-w-sm text-bone/75 lg:col-span-4 lg:col-start-9" data-reveal suppressHydrationWarning style={{ "--d": "120ms" } as React.CSSProperties}>
          These are our members, in our gym. Bags, a ring, and a coach on the floor for every class.
        </p>
      </div>

      <div className="grid gap-y-14 lg:grid-cols-12 lg:items-start lg:gap-x-8">
        {SHOTS.map((s, i) => (
          <figure key={s.image} className={`room-fig grid content-start gap-5 ${s.span} ${s.offset}`} style={{ "--speed": s.speed } as React.CSSProperties}>
            <div className={`relative ${s.aspect} overflow-hidden rounded-[3px] bg-steel`} data-clip style={{ "--d": `${i * 160}ms` } as React.CSSProperties}>
              <Img name={s.image} alt={s.alt} position={s.pos} className="grade" sizes="(min-width: 64rem) 45vw, 100vw" />
            </div>
            <figcaption className="grid max-w-xs gap-1.5" data-reveal suppressHydrationWarning style={{ "--d": `${i * 160 + 250}ms` } as React.CSSProperties}>
              <span className="font-semibold text-gold">{s.title}</span>
              <span className="text-bone/75">{s.body}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
