import Link from "next/link";
import { packages, plans } from "@/data/site";
import { zar } from "@/lib/format";
import { SectionHead } from "./SectionHead";

/**
 * The three plans as a list: name and price on one line, then classes a week and the button to apply for that plan.
 * On a phone "a month" sits under the price, so a price never splits. Used on the home page and the Train tab.
 */
export function Plans() {
  const four = packages.find((pkg) => pkg.id === "4-days")!;
  return (
    <section id="plans" className="cv-auto shell py-20 lg:py-40" aria-labelledby="plans-title">
      <SectionHead
        id="plans-title"
        title="Membership plans"
        intro="Choose how many classes you can make each week. Membership starts with 12 months, then continues month to month."
        action={{ href: "/membership/", label: "Compare prices and terms" }}
      />
      <ul className="border-t border-line">
        {plans.map((p, i) => (
          <li key={p.id} className="plan-row" data-reveal suppressHydrationWarning style={{ "--d": `${i * 90}ms` } as React.CSSProperties}>
            <h3 className="display ledger-term">
              {p.name}
              <span aria-hidden className="ledger-fill">{p.name}</span>
            </h3>
            <p className="grid justify-items-end gap-1 lg:justify-items-start">
              <span className="display tnum plan-price whitespace-nowrap text-gold-hi">{zar(p.price)}</span>
              <span className="small text-mute">a month</span>
            </p>
            <p className="col-span-2 max-w-md text-bone/75 lg:col-span-1">
              <strong className="font-semibold text-bone">{p.perWeek} classes a week.</strong> {p.line}
            </p>
            <Link href={`/apply/?plan=${p.id}`} className="btn btn-line col-span-2 justify-self-start lg:col-span-1 lg:justify-self-end">
              Apply for {p.name}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-bone/75">
        Prefer a smaller session? <Link href="/private-boxing-coaching-pretoria/" className="link text-bone">Four coaching sessions</Link> cost {zar(four.solo)} one-to-one or {zar(four.group)} per person in a group of two to four.
      </p>
    </section>
  );
}
