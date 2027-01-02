import { pageMeta, photo } from "@/lib/metadata";
import Link from "next/link";
import { ApplyBand } from "@/components/ApplyBand";
import { ApplySteps } from "@/components/ApplySteps";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { OpenNow } from "@/components/OpenNow";
import { PhotoBand } from "@/components/PhotoBand";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { site } from "@/data/site";

export const metadata = pageMeta(
  "/first-session/",
  "Your First Boxing Class in Pretoria",
  "What to bring, how to book and what you’ll learn in your first boxing class at All Saints in Lynnwood. No experience needed. Sparring is optional.",
  photo("first-session-band", "A coach helping a new boxer with their guard"),
);

// Everything here comes from the academy's membership agreement, code of conduct and FAQ.
const bring = [
  "Your own towel.",
  "Clean training clothes and closed shoes.",
  "Hand wraps and gloves. They're recommended from day one.",
];

const floor = [
  "Arrive on time. If you can't make a class, cancel in advance.",
  "Follow the coach's instructions, and stop immediately when told to.",
  "Wipe down the equipment you use.",
  "Phones on silent on the training floor.",
  "Don't film or photograph other members without their consent.",
];

export default function FirstSessionPage() {
  return (
    <>
      <section className="crown shell grid gap-8 pb-20 pt-32 lg:pt-40">
        <Breadcrumbs items={[{ name: "Your first session", path: "/first-session/" }]} />
        <h1 className="display display-xl max-w-[14ch]">
          <span className="line"><span>Your first session</span></span>
        </h1>
        <p className="lede fade-late max-w-2xl text-bone/85">
          New to boxing? Your coach will show you how to stand, move and throw a jab. You can train without sparring.
        </p>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/train/#schedule" className="link text-bone">Check class times</Link>
          <Link href="/membership/" className="link text-bone">See membership prices</Link>
        </div>
      </section>

      <PhotoBand name="first-session-band" alt="A coach adjusting a new member's guard in a misty teal-lit gym" position="50% 40%" />

      <section className="shell py-24 lg:py-32" aria-labelledby="before-title">
        <h2 id="before-title" className="display display-md pb-10" data-reveal suppressHydrationWarning>Before you come</h2>
        <ApplySteps />
      </section>

      <section className="shell grid gap-10 border-t border-line py-20 lg:grid-cols-12 lg:py-28" aria-labelledby="bring-title">
        <h2 id="bring-title" className="display display-md lg:col-span-4" data-reveal suppressHydrationWarning>What to bring</h2>
        <div className="grid gap-6 lg:col-span-7 lg:col-start-6">
          <ul className="grid gap-4 text-lg text-bone/85" data-reveal suppressHydrationWarning>
            {bring.map((b) => (
              <li key={b} className="border-b border-line pb-4">{b}</li>
            ))}
          </ul>
          <p className="text-bone/75" data-reveal suppressHydrationWarning>
            No kit yet? <Link href="/store/gear/?type=gloves" className="link text-bone">Gloves</Link> and{" "}
            <Link href="/store/gear/?type=wraps" className="link text-bone">wraps</Link> can be ordered online and collected at the gym.
          </p>
        </div>
      </section>

      <section className="shell grid gap-10 border-t border-line py-20 lg:grid-cols-12 lg:py-28" aria-labelledby="floor-title">
        <h2 id="floor-title" className="display display-md lg:col-span-4" data-reveal suppressHydrationWarning>On the floor</h2>
        <ul className="grid gap-4 text-lg text-bone/85 lg:col-span-7 lg:col-start-6" data-reveal suppressHydrationWarning>
          {floor.map((f) => (
            <li key={f} className="border-b border-line pb-4">{f}</li>
          ))}
        </ul>
      </section>

      <section className="shell grid gap-10 border-t border-line py-20 lg:grid-cols-12 lg:py-28" aria-labelledby="contact-title">
        <h2 id="contact-title" className="display display-md lg:col-span-4" data-reveal suppressHydrationWarning>When can I spar?</h2>
        <div className="grid gap-5 text-lg text-bone/85 lg:col-span-7 lg:col-start-6" data-reveal suppressHydrationWarning>
          <p>
            Your first sessions are about stance, footwork, defence and the jab. Nobody spars until a coach says they&apos;re ready.
          </p>
          <p>
            Sparring is voluntary and always supervised. It runs {site.sparring.toLowerCase()}, and full protective gear is compulsory.{" "}
            <Link href="/sparring/" className="link text-bone">How sparring works</Link>
          </p>
        </div>
      </section>

      <section className="shell grid gap-10 border-t border-line py-20 lg:grid-cols-12 lg:py-28" aria-labelledby="when-title">
        <h2 id="when-title" className="display display-md lg:col-span-4" data-reveal suppressHydrationWarning>When</h2>
        <div className="grid gap-5 text-lg text-bone/85 lg:col-span-7 lg:col-start-6" data-reveal suppressHydrationWarning>
          <p>
            Open {site.hours.open}–{site.hours.close} every day, with a class every hour. Booking is essential and classes are capped.
          </p>
          <OpenNow />
          <div className="flex flex-wrap gap-3 pt-4">
            <Link href="/apply/" className="btn btn-primary">Apply to train</Link>
            <WhatsAppLink />
            <Link href="/contact/" className="btn btn-line">Find the gym</Link>
          </div>
        </div>
      </section>

      <ApplyBand />
    </>
  );
}
