import { pageMeta, photo } from "@/lib/metadata";
import Link from "next/link";
import { Suspense } from "react";
import { AppSoon } from "@/components/AppSoon";
import { ApplySteps } from "@/components/ApplySteps";
import { Corner } from "@/components/Corner";
import { Faq } from "@/components/Faq";
import { HeroStage } from "@/components/HeroStage";
import { Img } from "@/components/Img";
import { Ledger } from "@/components/Ledger";
import { ProductCard } from "@/components/ProductCard";
import { ProgrammeIndex } from "@/components/ProgrammeIndex";
import { Plans } from "@/components/Plans";
import { RoomSequence } from "@/components/RoomSequence";
import { Schedule } from "@/components/Schedule";
import { SectionHead } from "@/components/SectionHead";
import { SpinBadge } from "@/components/SpinBadge";
import { StatueWarp } from "@/components/StatueWarp";
import { Ticker } from "@/components/Ticker";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { fighterSpotlight, faqs, plans, site } from "@/data/site";
import { waysIn } from "@/data/programmes";
import { productBySlug } from "@/data/products";
import { JsonLd } from "@/lib/jsonld";
import { zar } from "@/lib/format";
import { gymJsonLd } from "@/lib/schema";

export const metadata = pageMeta(
  "/",
  "Boxing Gym in Lynnwood, Pretoria East",
  `Train at All Saints Boxing Academy in Lynnwood. Explore coached classes for beginners and experienced boxers, daily start times and plans from ${zar(plans[0].price)} a month.`,
  photo("sil-red-punch", "A boxer throwing a jab in the red studio light"),
);

const tickerItems = [
  `Open ${site.hours.open}–${site.hours.close} daily`,
  "Classes every hour",
  `5 km & 10 km runs at ${site.runs.time}`,
  "Sparring Fridays & Saturday mornings",
  "Boxing. Nothing else.",
];

const featured = ["training-gloves", "hand-wraps", "headgear", "whey-protein-2kg"].map((s) => productBySlug(s)!);

const facts = [
  { value: site.hours.open, label: "First class, seven days a week" },
  { value: "2–4", label: "Coached classes a week, depending on your plan" },
  { value: "Fri & Sat", label: "Supervised sparring, once your coach approves you" },
];

export default function Home() {
  // Each section below the opening sits in its own Suspense boundary. Nothing in them waits on anything (the page is
  // static and fully prerendered), but React hydrates each boundary as a separate piece of work and lets the browser
  // breathe in between, instead of waking the whole long page in one task that blocks taps and scrolling on a phone.
  return (
    <>
      <JsonLd data={gymJsonLd()} />

      <HeroStage />
      {/* The page slides up over the opening stage, which stays put behind it. */}
      <div className="relative z-10 bg-ink shadow-[0_-40px_80px_-20px_rgb(0_0_0/0.9)]">
      {/* The gold band leads the page up over the opening; the round "apply" link rides its top edge. */}
      <div className="relative">
        <Ticker items={tickerItems} />
        <SpinBadge
          href="/apply/"
          label="Apply to train"
          ring="Apply to train · Lynnwood, Pretoria · "
          className="absolute right-[calc(var(--gutter)+5rem)] top-0 z-20 w-[8.75rem] -translate-y-1/2 max-lg:hidden"
        />
      </div>

      {/* What we are: the boxer emerges from the black */}
      {/* Keep sections before the timetable measurable so the first jump lands at the same place as later jumps. */}
      <section className="relative isolate overflow-hidden" aria-labelledby="manifesto-title">
        {/* Phones: the boxer first, the full width of the screen, sinking into the black under him; the words follow
            on plain black. Wider: he stands to the right of the words. */}
        <div className="parallax feather-bottom relative aspect-[4/3] overflow-hidden lg:hidden">
          <Img name="jab-studio" alt="A boxer throwing a jab, lit from the side against black" position="58% 45%" className="grade" sizes="100vw" />
        </div>
        <div className="parallax feather-left absolute inset-y-0 right-0 -z-10 hidden w-[62%] lg:block">
          <Img name="jab-studio" alt="" position="70% 40%" className="grade" sizes="62vw" />
        </div>
        <div className="shell relative -mt-14 grid content-center gap-12 pb-20 lg:mt-0 lg:min-h-[max(100svh,44rem)] lg:gap-14 lg:py-28">
          <div className="grid max-w-2xl gap-8">
            <h2 id="manifesto-title" className="display display-xl" data-reveal suppressHydrationWarning>
              <span className="outline-type">Boxing.</span>
              <br />
              Nothing else.
            </h2>
            <p className="lede max-w-lg" data-reveal suppressHydrationWarning style={{ "--d": "120ms" } as React.CSSProperties}>
              It starts with your feet. Find your balance, keep your guard up and land a clean jab. Then do it again, with a coach watching what changes.
            </p>
            <p className="max-w-lg text-bone/75" data-reveal suppressHydrationWarning style={{ "--d": "200ms" } as React.CSSProperties}>
              We keep classes small so your coach can see where your guard drops or your feet cross. Membership starts with an application. Once you join, book each class in advance.
            </p>
          </div>
          {/* Phones: three short rows, figure then words. Wider: three columns. */}
          <dl className="grid max-w-3xl gap-5 border-t border-line pt-8 sm:grid-cols-3 sm:gap-8 sm:pt-10">
            {facts.map((f, i) => (
              <div
                key={f.value}
                className="grid grid-cols-[6.25rem_1fr] items-baseline gap-x-4 sm:grid-cols-1 sm:content-start sm:gap-2"
                data-reveal suppressHydrationWarning
                style={{ "--d": `${i * 100}ms` } as React.CSSProperties}
              >
                <dt className="display tnum text-[1.75rem] leading-none text-gold sm:text-[clamp(2.4rem,4vw,3.4rem)]">{f.value}</dt>
                <dd className="text-bone/75 sm:max-w-[16rem]">{f.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Ways in */}
      <Suspense>
      <section className="shell py-20 lg:py-40" aria-labelledby="ways-title">
        <SectionHead
          id="ways-title"
          title="Ways to train"
          intro="Start with a group class, work one-to-one with a coach or get ready for your first sparring round."
        />
        <ProgrammeIndex items={waysIn} />
      </section>
      </Suspense>

      <Suspense>
      <RoomSequence />
      </Suspense>

      {/* When you can train: today's classes, live. */}
      <Suspense>
      <Schedule />
      </Suspense>

      {/* Membership */}
      <Suspense>
      <Plans />
      </Suspense>

      {/* The members' app is on its way. */}
      <Suspense>
      <AppSoon />
      </Suspense>

      {/* One of ours */}
      <Suspense>
      {fighterSpotlight.enabled && (
        <section className="cv-auto relative isolate overflow-hidden border-y border-line bg-coal [contain-intrinsic-size:auto_900px]" aria-labelledby="fighter-title">
          {/* Desktop: his name, story and record on the left; his portrait large on the right, standing on the section's
              bottom edge. Phones: name, story, record, then the portrait closing the section. */}
          <div className="shell grid lg:grid-cols-12 lg:gap-x-16">
            <div className="grid content-center gap-8 pb-14 pt-20 lg:col-span-6 lg:py-32" data-reveal suppressHydrationWarning>
              <h2 id="fighter-title" className="display display-xl">
                <span className="gold-text">Nipho</span>
                <br />
                Phungula
              </h2>
              <p className="lede max-w-xl text-bone/85">{fighterSpotlight.story}</p>
              <dl className="fighter-stats">
                <div>
                  <dt>Division</dt>
                  <dd>{fighterSpotlight.division.replace(/^Professional /, "Pro ")}</dd>
                </div>
                <div>
                  <dt>Coaches</dt>
                  <dd>Vusi and Rayyaan</dd>
                </div>
                <div>
                  <dt>Next goal</dt>
                  <dd>{fighterSpotlight.goal}</dd>
                </div>
              </dl>
              <a href={fighterSpotlight.source.href} className="hover-line justify-self-start font-semibold text-bone" rel="noopener" target="_blank">
                {fighterSpotlight.source.label} <span aria-hidden>→</span>
              </a>
            </div>
            {/* His portrait's backdrop is the section's own coal (brand-source/originals/fighter-nipho-process.mjs), so he
                stands in the section with no frame, shoulders on the bottom edge. */}
            <div className="relative mx-auto aspect-[4/5] w-full max-w-md self-end lg:col-span-6 lg:max-w-none lg:pt-16" data-reveal suppressHydrationWarning style={{ "--d": "120ms" } as React.CSSProperties}>
              <Img name="fighter-nipho" alt="Portrait of Nipho Phungula" sizes="(min-width: 64rem) 44vw, 28rem" position="50% 100%" placeholder={false} />
            </div>
          </div>
        </section>
      )}

      </Suspense>
      <Suspense>
      <Corner />
      </Suspense>

      {/* Kit */}
      <Suspense>
      <section className="cv-auto shell border-t border-line py-20 lg:py-32" aria-labelledby="kit-title">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div className="grid max-w-xl gap-4">
              <h2 id="kit-title" className="display display-lg" data-reveal suppressHydrationWarning>Boxing kit</h2>
              <p className="text-bone/75" data-reveal suppressHydrationWarning>Shop gloves, wraps and protective gear. Collect free in Lynnwood or choose delivery anywhere in South Africa.</p>
            </div>
            <Link href="/store/" className="btn btn-line" data-reveal suppressHydrationWarning>Shop the store</Link>
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.slug} product={p} sizes="(min-width: 64rem) 22vw, 50vw" />
            ))}
          </div>
      </section>
      </Suspense>

      {/* Questions */}
      <Suspense>
      <Ledger
        id="faq-title"
        title="Before you apply"
        intro={<>Questions about your first class, membership or sparring? <Link href="/contact/" className="link text-bone">Ask a coach</Link>.</>}
        className="cv-auto border-t border-line"
      >
        <Faq items={faqs.slice(0, 6)} />
      </Ledger>
      </Suspense>


      {/* Apply: a bronze boxer, arms up, on black with a gold glow around him (baked into the image, see
          brand-source/originals/victory-raise-process.mjs). Desktop: the words on the left, him on the right in a frame
          cut close around his fists. Phones: him, then the words. */}
      <Suspense>
      <section className="cv-auto relative isolate overflow-hidden border-t border-line bg-black py-24 lg:py-36 [contain-intrinsic-size:auto_1300px]" aria-labelledby="apply-title">
        <div className="shell">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-x-16">
          <div className="statue relative aspect-[6/5] w-full lg:order-2 lg:col-span-7 lg:-mr-[3vw]">
            <Img name="victory-raise" alt="A faceted bronze figure of a boxer with both gloved fists raised, glowing gold against black" sizes="(min-width: 64rem) 55vw, 100vw" placeholder={false} />
            {/* He bends under the pointer like glass. */}
            <StatueWarp />
            {/* His waist sinks into the black. */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black to-transparent" />
          </div>
          <div className="grid gap-7 lg:order-1 lg:col-span-5">
            <h2 id="apply-title" className="display max-w-[13ch] text-[clamp(2.1rem,4.1vw,3.9rem)]" data-reveal suppressHydrationWarning>
              Ready to <span className="gold-text">box?</span>
            </h2>
            <p className="lede max-w-md text-bone/80" data-reveal suppressHydrationWarning>
              Tell us what you want to work on. A coach will read your application and get in touch about your first session.
            </p>
            <div className="flex flex-wrap gap-3" data-reveal suppressHydrationWarning>
              <Link href="/apply/" className="btn btn-primary" data-apply-cta>Start your application</Link>
              <Link href="/contact/" className="btn btn-line">Ask a question</Link>
              <WhatsAppLink />
            </div>
          </div>
          <ApplySteps className="lg:order-3 lg:col-span-12 lg:mt-8" />
        </div>
        </div>
      </section>
      </Suspense>
      </div>
    </>
  );
}
