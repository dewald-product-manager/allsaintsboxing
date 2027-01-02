import { pageMeta, photo } from "@/lib/metadata";
import Link from "next/link";
import { ApplyBand } from "@/components/ApplyBand";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Img } from "@/components/Img";
import { Ledger, LedgerRows } from "@/components/Ledger";
import { fighterSpotlight, site } from "@/data/site";

export const metadata = pageMeta(
  "/about/",
  "Our Pretoria Boxing Coaches and Academy",
  "Meet Coach Vusi and Coach Rayyaan at All Saints Boxing Academy in Lynnwood, Pretoria. See how small classes work and what the coaches expect in the gym.",
  photo("real-ring", "The ring at All Saints Boxing Academy in Lynnwood"),
);

/** Each statement in two parts: the second is set in gold. */
const beliefs = [
  { t: ["Boxing is", "a craft."], b: "Start with your stance. Keep your balance as you move. Bring your hand back to your guard after every jab. That’s how we teach." },
  { t: ["Fewer people.", "More coaching."], b: "Classes are booked and capped, so a coach knows your name, your stance and what you got wrong last week." },
  { t: ["Commitment", "over numbers."], b: "We ask you to apply so a coach can learn what you want to achieve and how often you can train." },
  { t: ["Sparring", "is optional."], b: "Contact is voluntary and always supervised. Nobody spars until a coach says they're ready, and never without the right gear." },
];

/** The lighter end of the code of conduct (src/data/legal.ts): each rule taken from there, put shortly, with a line of our own. */
const rules = [
  { rule: "No firearms.", line: "You're here to learn to use your hands." },
  { rule: "Phones on silent.", line: "On the floor, the only thing that rings is the bell." },
  { rule: "Bring your own towel.", line: "Sweat is personal. Keep it that way." },
  { rule: "Arrive on time.", line: "The round starts whether you're here or not." },
  { rule: "Ask before you film.", line: "Not everyone wants to be in your highlight reel." },
  { rule: "No smoking or vaping.", line: "You'll want that breath in the last round." },
];

export default function AboutPage() {
  return (
    <>
      <section className="relative isolate grid min-h-[90svh] content-end overflow-hidden pb-16 pt-32">
        <div className="absolute inset-0 -z-10">
          <div className="slow-zoom absolute inset-0">
            <Img name="about-hero" alt="A boxer in his guard beside a heavy bag, shot from below against a darkening sky, in black and white" priority position="62% 30%" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/10" />
        </div>
        <div className="shell grid gap-8">
          <Breadcrumbs items={[{ name: "About", path: "/about/" }]} />
          <h1 className="display display-xl max-w-[16ch]">
            <span className="line"><span>A boxing gym. On purpose.</span></span>
          </h1>
          <p className="lede fade-late max-w-2xl text-bone/85">
            {site.name} is in {site.locality}, {site.city}. We teach boxing and nothing else, to a small number of people who want to learn it properly.
          </p>
        </div>
      </section>

      {/* Desktop: the heading holds on the left while four statements pass on the right, each lighting up as it reaches
          the middle of the screen (globals.css, .belief). Phones: heading, then the statements. */}
      <section className="shell py-24 lg:py-40" aria-labelledby="believe-title">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-16">
          <div className="grid content-start gap-5 lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <h2 id="believe-title" className="display display-lg" data-reveal suppressHydrationWarning>What we hold to</h2>
            <p className="max-w-xs text-bone/75" data-reveal suppressHydrationWarning>Four things that don&rsquo;t change, whoever walks through the door.</p>
          </div>
          <ol className="grid lg:col-span-8">
            {beliefs.map((x) => (
              <li key={x.b} className="belief grid gap-5 border-t border-line py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,17rem)] md:items-end md:gap-10 lg:py-14">
                <h3 className="display belief-title">
                  {x.t[0]}
                  <br />
                  <span className="gold-text">{x.t[1]}</span>
                </h3>
                <p className="text-bone/75">{x.b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Champions are made: laid out as the home page's "Your corner", the boxer getting up faded into the black under the
          heading and the empty left of the section. */}
      <section className="relative isolate overflow-hidden" aria-labelledby="getup-title">
        <div className="corner-mood" aria-hidden>
          <Img name="get-up" alt="" position="60% 40%" sizes="(min-width: 64rem) 60vw, 100vw" placeholder={false} />
        </div>
        <div className="shell py-20 lg:py-40">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <h2 id="getup-title" className="display display-xl lg:col-span-8" data-reveal suppressHydrationWarning>
              Champions are
              <br />
              <span className="gold-text">made here</span>
            </h2>
            <p className="max-w-sm text-bone/75 lg:col-span-4 lg:col-start-9" data-reveal suppressHydrationWarning>
              Everyone goes down: in sparring, in a hard week, in the last round when your legs have gone. What boxing teaches is the
              getting up. Then you&rsquo;re back tomorrow, and you go again.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-line wash py-24 lg:py-36" aria-labelledby="coaches-title">
        <div className="shell grid gap-14 lg:grid-cols-12">
          <div className="grid content-start gap-6 lg:col-span-5">
            <h2 id="coaches-title" className="display display-lg">The coaches</h2>
            <p className="text-bone/75">
              Coach Vusi leads the academy, with Coach Rayyaan alongside him on the floor and in the corner.
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {site.coaches.map((c, i) => (
              <li key={c.name} className="grid gap-4">
                <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-steel" data-clip style={{ "--d": `${i * 120}ms` } as React.CSSProperties}>
                  {/* Until a real portrait is supplied, no stock photo stands in for a real person. */}
                  {c.photo ? (
                    <Img name={c.photo} alt={`Portrait of ${c.name}`} sizes="(min-width: 64rem) 28vw, (min-width: 40rem) 45vw, 100vw" className="grade" />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(90%_70%_at_50%_20%,#2a2b30,#121214)]" role="img" aria-label={`Portrait of ${c.name} coming soon`}>
                      <span className="display gold-text text-[clamp(6rem,14vw,11rem)]">{c.name.split(" ")[1][0]}</span>
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="display display-sm">{c.name}</h3>
                  <p className="text-mute">{c.role}</p>
                  {c.credentials && <p className="mt-2 text-bone/75">{c.credentials}</p>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {fighterSpotlight.enabled && (
        <section className="shell grid gap-10 py-24 lg:grid-cols-12 lg:py-36" aria-labelledby="ab-fighter">
          <div className="grid content-start gap-8 lg:col-span-5">
            <h2 id="ab-fighter" className="display display-lg">In the pro ranks</h2>
            {/* A small portrait, cut like the coaches' above. */}
            <div className="relative aspect-[4/5] w-full max-w-[13rem] overflow-hidden rounded-sm bg-coal lg:max-w-[15rem]" data-clip>
              <Img name="fighter-nipho" alt="Portrait of Nipho Phungula" sizes="15rem" position="50% 30%" />
            </div>
          </div>
          <div className="grid content-start gap-5 lg:col-span-7">
            <p className="lede">{fighterSpotlight.name}</p>
            <p className="text-bone/75">
              {fighterSpotlight.division}. {fighterSpotlight.story} His goal: {fighterSpotlight.goal.toLowerCase()}.
            </p>
            <a href={fighterSpotlight.source.href} className="link justify-self-start" target="_blank" rel="noopener">
              {fighterSpotlight.source.label}
            </a>
          </div>
        </section>
      )}

      <Ledger
        id="rules-title"
        title="House rules"
        intro="The short version. Respect the room, wipe down what you use, and keep these in mind."
        aside={<Link href="/terms/#conduct" className="link text-bone">Read the full code of conduct</Link>}
        className="wash border-t border-line"
      >
        <LedgerRows rows={rules.map((r) => ({ term: r.rule, body: r.line }))} />
      </Ledger>

      <ApplyBand />
    </>
  );
}
