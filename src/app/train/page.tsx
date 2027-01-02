import { pageMeta, photo } from "@/lib/metadata";
import Link from "next/link";
import { ApplySteps } from "@/components/ApplySteps";
import { Plans } from "@/components/Plans";
import { ProgrammeIndex } from "@/components/ProgrammeIndex";
import { Schedule } from "@/components/Schedule";
import { SectionHead } from "@/components/SectionHead";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { waysInTrain } from "@/data/programmes";

export const metadata = pageMeta(
  "/train/",
  "Boxing Timetable and Training in Pretoria",
  "Find a boxing class in Lynnwood, Pretoria. Check daily start times, evening runs and supervised sparring, then compare weekly training plans.",
  photo("real-class", "Training at All Saints Boxing Academy"),
);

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
          Train in Lynnwood, Pretoria East, seven days a week. Check the <a href="#schedule" className="link text-bone">class timetable</a> or <a href="#plans" className="link text-bone">compare memberships</a>.
        </p>
        <div className="fade-late flex flex-wrap gap-3">
          <Link href="/apply/" className="btn btn-primary" data-apply-cta>Apply to train</Link>
          <Link href="/first-session/" className="btn btn-line">Your first session</Link>
        </div>
      </section>

      <section className="shell py-16 lg:py-28" aria-labelledby="ways-title">
        <SectionHead
          id="ways-title"
          title="Ways to train"
          intro="Start with a group class, work one-to-one with a coach or get ready for your first sparring round."
        />
        <ProgrammeIndex items={waysInTrain} />
      </section>

      <Schedule />

      <Plans />

      <section className="cv-auto shell border-t border-line py-20 lg:py-32" aria-labelledby="start-title">
        <SectionHead
          id="start-title"
          title="How to start"
          intro="Your application takes about ten minutes. A coach will get in touch to arrange your first session."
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
