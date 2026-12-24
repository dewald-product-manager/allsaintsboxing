import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Clauses } from "@/components/Clauses";
import { agreement, conduct, indemnity, landlordDisclaimer } from "@/data/legal";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Membership terms, indemnity and code of conduct",
  description: "The All Saints Boxing Academy membership agreement, participant indemnity, code of conduct and premises disclaimer.",
  alternates: { canonical: "/terms/" },
};

export default function TermsPage() {
  return (
    <div className="shell pb-24 pt-32 lg:pt-40">
      <div className="grid gap-8 pb-16">
        <Breadcrumbs items={[{ name: "Terms", path: "/terms/" }]} />
        <h1 className="display display-xl max-w-[14ch]">Membership terms</h1>
        <p className="lede max-w-2xl text-bone/85">
          These are the documents every member accepts when they apply. Read them before you sign. If anything is unclear, ask a coach.
        </p>
        <nav aria-label="On this page" className="flex flex-wrap gap-x-8 gap-y-3">
          <a href="#agreement" className="link">Membership agreement</a>
          <a href="#indemnity" className="link">Indemnity</a>
          <a href="#conduct" className="link">Code of conduct</a>
          <a href="#premises" className="link">Premises disclaimer</a>
        </nav>
      </div>
      <Clauses
        id="agreement"
        title="Membership agreement"
        intro={`Between ${site.name} (registration ${site.registration}) and the member named in the application.`}
        clauses={agreement}
      />
      <Clauses id="indemnity" title="Participant indemnity" clauses={indemnity} />
      <Clauses id="conduct" title="Code of conduct" clauses={conduct} />
      <section id="premises" className="grid gap-10 border-t border-line py-16 lg:grid-cols-12" aria-labelledby="premises-title">
        <h2 id="premises-title" className="display display-md lg:col-span-4">Premises disclaimer</h2>
        <p className="prose-legal lg:col-span-8">{landlordDisclaimer}</p>
      </section>
    </div>
  );
}
