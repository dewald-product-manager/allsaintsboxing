import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ApplicationForm } from "@/components/ApplicationForm";
import { ApplySteps } from "@/components/ApplySteps";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Apply to train",
  description:
    "Apply for membership at All Saints Boxing in Lynnwood, Pretoria. A coach reads every application and contacts you to arrange your first session.",
  alternates: { canonical: "/apply/" },
};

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
          <p className="lede fade-late max-w-sm text-bone/85">We keep membership small so the coaching stays personal. Tell us who you are.</p>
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
