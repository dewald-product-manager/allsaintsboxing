import Link from "next/link";
import { Img } from "@/components/Img";

export default function NotFound() {
  return (
    <section className="relative isolate grid min-h-[100svh] content-center overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Img name="hero-ring" alt="" position="50% 35%" className="opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/20" />
      </div>
      <div className="shell grid justify-items-start gap-8">
        <h1 className="display display-giant">Wrong corner.</h1>
        <p className="lede max-w-md text-bone/85">This page doesn&apos;t exist, or it moved. Let&apos;s get you back in the ring.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary">Home</Link>
          <Link href="/boxing-classes-pretoria/" className="btn btn-line">Classes</Link>
        </div>
      </div>
    </section>
  );
}
