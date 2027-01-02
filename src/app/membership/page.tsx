import { pageMeta, photo } from "@/lib/metadata";
import Link from "next/link";
import { ApplyBand } from "@/components/ApplyBand";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Faq } from "@/components/Faq";
import { PhotoBand } from "@/components/PhotoBand";
import { Ledger, LedgerRows } from "@/components/Ledger";
import { PackagesTable } from "@/components/ProgrammePage";
import { faqs, plans, site, terms } from "@/data/site";
import { zar } from "@/lib/format";

export const metadata = pageMeta(
  "/membership/",
  "Boxing Membership Prices in Pretoria",
  `Compare two, three and four coached classes a week in Lynnwood, Pretoria. Plans start at ${zar(plans[0].price)} a month. See terms and one-to-one or group coaching fees.`,
  photo("wraps-red", "A boxer wrapping her hands before training"),
);

export default function MembershipPage() {
  return (
    <>
      <section className="crown shell grid gap-8 pb-16 pt-32 lg:pt-40">
        <Breadcrumbs items={[{ name: "Membership", path: "/membership/" }]} />
        <h1 className="display display-xl max-w-[14ch]">
          <span className="line"><span>Membership and prices</span></span>
        </h1>
        <p className="lede fade-late max-w-2xl text-bone/85">
          Choose two, three or four coached classes a week. Each plan starts with a 12-month term, then continues month to month.
        </p>
      </section>

      <section className="shell pb-24" aria-label="Membership plans">
        <div className="grid gap-px overflow-hidden rounded-sm border border-line bg-line lg:grid-cols-3">
          {plans.map((p, i) => (
            <article
              key={p.id}
              className={`grid content-between gap-14 p-8 lg:p-10 ${i === 1 ? "bg-steel" : "bg-ink"}`}
              data-reveal suppressHydrationWarning
              style={{ "--d": `${i * 90}ms` } as React.CSSProperties}
            >
              <div className="grid gap-3">
                <h2 className="display display-md">{p.name}</h2>
                <p className="text-bone/75">{p.line}</p>
              </div>
              <div className="grid gap-6">
                <p className="display tnum text-[clamp(3.5rem,6vw,5.5rem)] leading-none text-gold">
                  {zar(p.price)}
                  <span className="mt-2 block font-sans text-base font-normal normal-case text-mute [font-stretch:100%]">
                    a month, {p.perWeek} classes a week
                  </span>
                </p>
                <Link href={`/apply/?plan=${p.id}`} className={`btn ${i === 1 ? "btn-primary" : "btn-line"} justify-self-start`}>
                  Apply for {p.name}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <PhotoBand name="wraps-red" alt="A boxer in a black sports top wrapping her hands in red wraps beside a heavy bag, a ring behind her" position="50% 22%" fade="soft" />

      <Ledger
        id="terms-title"
        title="Membership terms"
        intro="Check how to pay, book classes, pause your membership or cancel."
        aside={
          <p className="small max-w-xs text-mute">
            Read the full <Link href="/terms/" className="link text-bone">membership terms</Link>. Registration and equipment fees, where they apply, are charged separately.
          </p>
        }
        className="wash border-b border-line"
      >
        <LedgerRows
          rows={[
            { term: "Term", body: `${terms.initialMonths} months to start, then month to month.` },
            { term: "Cancelling", body: `Any time, with ${terms.noticeDays}' written notice. A reasonable fee may apply in the first 12 months.` },
            { term: "Paying", body: `Monthly in advance, by ${terms.payBy}. ${terms.methods.join(", ")}.` },
            { term: "Freezing", body: "Apply in writing for injury, illness, pregnancy or travel. Frozen months don't count towards your 12." },
            { term: "Booking", body: "Book every class. Capacity is limited, so cancel in advance if you can't make it." },
            { term: "Included", body: `Gym access during booked classes between ${site.hours.open} and ${site.hours.close} daily, the ${site.runs.time} runs and supervised sparring where your plan provides.` },
          ]}
        />
      </Ledger>

      <PackagesTable />

      <Ledger
        id="mq-title"
        title="Questions about joining"
        intro={<>Cost, contracts, pausing and booking. Anything else? <Link href="/contact/" className="link text-bone">Ask a coach</Link>.</>}
        className="border-t border-line"
      >
        <Faq items={[faqs[1], faqs[2], faqs[5], faqs[6]]} />
      </Ledger>

      <ApplyBand />
    </>
  );
}
