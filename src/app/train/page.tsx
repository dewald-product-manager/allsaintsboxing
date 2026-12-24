import type { Metadata } from "next";
import Link from "next/link";
import { ApplySteps } from "@/components/ApplySteps";
import { Plans } from "@/components/Plans";
import { ProgrammeIndex } from "@/components/ProgrammeIndex";
import { Schedule } from "@/components/Schedule";
import { SectionHead } from "@/components/SectionHead";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { waysInTrain } from "@/data/programmes";

export const metadata: Metadata = {
  title: "Train: classes, times and plans",
  description:
    "Every way to train at All Saints Boxing in Lynnwood, Pretoria: classes every hour from 04:30, juniors, women, private coaching, sparring and runs. Today's times, the three plans and how to start.",
  alternates: { canonical: "/train/" },
};

/**
 * The Train tab's first screen, and a page of its own on a desktop: every way in, when classes run, what it costs and
 * how to start, in the order someone deciding to train asks those questions. Each part is the same one the home page
 * uses, so the two never disagree.
 */
export default function TrainPage() {
  return (
    <>
      <section className="crown shell grid gap-6 pb-4 pt-28 lg:pb-8 lg:pt-40">
        <h1 className="display display-xl">
          <span className="line"><span>Train</span></span>
        </h1>
        <p className="lede fade-late max-w-2xl text-bone/85">
          A coached class every hour, every day of the week. Find your way in, check today&apos;s times, then apply.
        </p>
        <div className="fade-late flex flex-wrap gap-3">
          <Link href="/apply/" className="btn btn-primary" data-apply-cta>Apply to train</Link>
          <Link href="/first-session/" className="btn btn-line">Your first session</Link>
        </div>
      </section>

      <section className="shell py-16 lg:py-28" aria-labelledby="ways-title">
        <SectionHead
          id="ways-title"
          title="Find your way in"
          intro="Every member learns the same fundamentals. Where you start depends on who you are and what you want from the sport."
        />
        <ProgrammeIndex items={waysInTrain} />
      </section>

      <Schedule />

      <Plans />

      <section className="cv-auto shell border-t border-line py-20 lg:py-32" aria-labelledby="start-title">
        <SectionHead
          id="start-title"
          title="How to start"
          intro="Apply online, hear back from a coach, train your first session. Questions first? Message us."
        />
        <ApplySteps />
        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/apply/" className="btn btn-primary" data-apply-cta>Start your application</Link>
          <WhatsAppLink />
          <Link href="/contact/" className="btn btn-line">Contact the academy</Link>
        </div>
      </section>
    </>
  );
}
