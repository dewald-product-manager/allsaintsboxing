import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Reference } from "@/components/Received";

export const metadata: Metadata = { title: "Order received", robots: { index: false } };

export default function OrderReceived() {
  return (
    <section className="shell grid min-h-[80svh] content-center justify-items-start gap-8 py-32">
      <h1 className="display display-xl max-w-[12ch]">Order received.</h1>
      <Suspense fallback={null}>
        <Reference label="Your order reference" />
      </Suspense>
      <p className="lede max-w-xl text-bone/85">
        We&apos;ve emailed you a summary. If you chose EFT, our bank details are in that email. We&apos;ll let you know when your order is ready.
      </p>
      <Link href="/store/" className="btn btn-line">Back to the store</Link>
    </section>
  );
}
