import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Privacy policy (POPIA)",
  description: "How All Saints Boxing Academy collects, uses and protects your personal information under POPIA.",
  alternates: { canonical: "/privacy/" },
};

// TODO: the academy must name its Information Officer and confirm retention periods.
const sections: [string, string[]][] = [
  ["Who we are", [
    `${site.name} (registration ${site.registration}) is the responsible party for personal information collected through this website and at the gym, under the Protection of Personal Information Act 4 of 2013 (POPIA).`,
  ]],
  ["What we collect", [
    "Applications: your name, ID or passport number, date of birth, contact details, address, emergency contact, training history and goals.",
    "Health: the health declaration and any medical aid, conditions, allergies, medication or injury details you choose to share, so the coaches can keep you safe.",
    "Under-18s: the parent or guardian's name, ID number, relationship and consent.",
    "Store orders: your name, contact details, delivery address and what you ordered.",
    "Messages you send us through the contact form.",
  ]],
  ["Why we use it", [
    "To assess your application, run your membership, take payment, keep you safe in training and contact you or your emergency contact if something goes wrong.",
    "To fulfil store orders and answer your questions.",
    "We only use photos or video of you for marketing if you gave consent in your application. You can withdraw that consent at any time.",
  ]],
  ["Who sees it", [
    "Only the academy's management and coaches. Application and order details are sent to us by email through our email provider (Resend), which processes them on our behalf.",
    "We do not sell your information, and we do not share it with World Risk, the owner of the premises.",
  ]],
  ["How long we keep it", [
    "For as long as you are a member, and afterwards only as long as the law requires or allows. Applications that don't go ahead are deleted.",
  ]],
  ["Your rights", [
    "You may ask to see the information we hold about you, ask us to correct or delete it, or object to how we use it. You may also complain to the Information Regulator (inforegulator.org.za).",
  ]],
  ["Cookies", [
    "This site does not use tracking or advertising cookies. Your shopping cart is stored in your own browser.",
  ]],
];

export default function PrivacyPage() {
  return (
    <div className="shell pb-24 pt-32 lg:pt-40">
      <div className="grid gap-8 pb-16">
        <Breadcrumbs items={[{ name: "Privacy", path: "/privacy/" }]} />
        <h1 className="display display-xl">Privacy</h1>
        <p className="lede max-w-2xl text-bone/85">What we collect, why, and what you can ask us to do with it.</p>
      </div>
      <div className="grid gap-0">
        {sections.map(([t, ps]) => (
          <section key={t} className="grid gap-6 border-t border-line py-12 lg:grid-cols-12">
            <h2 className="display display-sm lg:col-span-4">{t}</h2>
            <div className="prose-legal grid gap-4 lg:col-span-8">
              {ps.map((p) => <p key={p}>{p}</p>)}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-8 text-bone/75">
        Questions about your information? <Link href="/contact/" className="link text-bone">Contact us</Link>.
      </p>
    </div>
  );
}
