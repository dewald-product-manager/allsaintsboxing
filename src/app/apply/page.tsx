import { pageMeta, photo } from "@/lib/metadata";
import Link from "next/link";
import { Suspense } from "react";
import { ApplicationForm } from "@/components/ApplicationForm";
import { ApplySteps } from "@/components/ApplySteps";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { site } from "@/data/site";

export const metadata = pageMeta(
  "/apply/",
  "Apply for Boxing Membership in Lynnwood",
  "Apply to train at All Saints Boxing Academy in Pretoria. Choose a membership plan and tell us about your training. A coach will contact you about your first class.",
  photo("real-class", "A training session at All Saints Boxing Academy"),
);

export default function ApplyPage() {
  return (
    <div className="crown">
      <div className="shell grid gap-14 pb-28 pt-32 lg:grid-cols-12 lg:gap-x-16 lg:pt-40">
        {/* The ask and how joining works hold on the left while the form scrolls on the right. */}
        <div className="grid content-start gap-8 lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <Breadcrumbs items={[{ name: "Apply", path: "/apply/" }]} />
          <h1 className="display display-xl">
            <span className="line"><span>Apply to train</span></span>
          </h1>
          <p className="lede fade-late max-w-sm text-bone/85">Allow about ten minutes. You can review your answers before sending. There’s no payment when you apply.</p>
          <ApplySteps stack className="fade-late" />
          <p className="small fade-late max-w-sm text-mute">
            Questions first? {site.phone ? `Call or WhatsApp ${site.phone}, or ` : ""}<Link href="/contact/" className="link text-bone">contact the academy</Link>.
          </p>
        </div>
        <div className="apply-panel lg:col-span-8">
          <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
            <ApplicationForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
