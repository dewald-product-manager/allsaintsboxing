import type { Metadata } from "next";
import Link from "next/link";
import { Img } from "@/components/Img";

export const metadata: Metadata = { title: "Application received", robots: { index: false } };

export default function ApplicationReceived() {
  return (
    <section className="relative isolate overflow-hidden bg-mist text-ink">
      <div className="absolute inset-0 -z-10">
        <Img name="sil-teal-flex" alt="" position="50% 35%" priority />
      </div>
      <div className="shell grid min-h-[100svh] content-center justify-items-start gap-8 py-32">
        <h1 className="display display-giant max-w-[10ch]">
          <span className="line"><span>You&apos;re in the queue.</span></span>
        </h1>
        <p className="lede fade-late max-w-lg !text-ink">
          Thanks for applying. We&apos;ve emailed you a copy. A coach will read your application and contact you to arrange your first session.
        </p>
        <div className="fade-late flex flex-wrap gap-3">
          <Link href="/store/gear/" className="btn btn-ink">Get your wraps and gloves</Link>
          <Link href="/" className="btn border border-ink/40 text-ink hover:border-ink">Back home</Link>
        </div>
      </div>
    </section>
  );
}
