import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Img } from "@/components/Img";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

const paths = [
  { term: "New here", body: "Apply to train. A coach reads every application and gets in touch to arrange your first session.", href: "/apply/", cta: "Apply to train" },
  { term: "Already a member", body: "Member sign-in is on its way. Until then, the academy can help with anything about your membership.", href: "/contact/", cta: "Contact the academy" },
];

/**
 * Where member sign-in will live. Until accounts exist it says so plainly and points to what works today, as two ruled
 * paths in the same style as the site's other lists. A backlit figure holds the left half on a desktop and sits above
 * the words on a phone, melted into the black either way.
 */
export default function Account() {
  return (
    <section className="relative grid min-h-[100svh] lg:grid-cols-2">
      <div className="relative min-h-[46svh] overflow-hidden lg:min-h-0">
        <Img name="signin-spar" alt="Two boxers sparring in the ring, one slipping behind his gloves as the other throws, in black and white" position="45% 55%" sizes="(min-width: 64rem) 50vw, 100vw" priority />
        <div className="melt-up h-[55%] lg:hidden" />
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[55%] bg-gradient-to-l from-ink via-ink/75 to-transparent lg:block" />
        <div className="melt-down h-[40%]" />
      </div>
      <div className="shell grid content-center gap-10 pb-24 pt-4 lg:py-36 lg:pl-16">
        <div className="grid gap-5">
          <h1 className="display display-lg">
            <span className="line"><span>Join the</span></span>
            <span className="line"><span className="gold-text">movement</span></span>
          </h1>
          <p className="lede fade-late max-w-md text-bone/80">Sign in, or start your application. Two ways in, one standard once you&rsquo;re here.</p>
        </div>
        <ul className="ledger fade-late max-w-xl">
          {paths.map((p) => (
            <li key={p.term}>
              <Link href={p.href} className="ledger-row path-row">
                <span className="display ledger-term">
                  {p.term}
                  <span aria-hidden className="ledger-fill">{p.term}</span>
                </span>
                <span className="grid gap-3">
                  <span className="text-bone/70">{p.body}</span>
                  <span className="flex items-center gap-2 font-semibold text-bone">
                    {p.cta}
                    <ArrowRight className="path-arrow h-4 w-4 text-gold-hi" aria-hidden />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
