import Link from "next/link";
import { Img } from "./Img";

/** Closing call to action used on inner pages: the red light burns in from the right, words sit on black. The photo is
 *  held to its top edge, so a wide screen trims his legs, never his head. */
export function ApplyBand() {
  return (
    <section className="relative isolate overflow-hidden bg-ink" aria-labelledby="band-title">
      <div className="band-media absolute inset-0 -z-10 lg:left-[35%]">
        <div className="absolute inset-0 -scale-x-100">
          <Img name="sil-red-guard" alt="" position="40% 0%" className="hero-photo" sizes="(min-width: 64rem) 65vw, 100vw" />
        </div>
        {/* The photo's top edge eases in out of the black rather than starting on a line. */}
        <div className="melt-down h-[62%]" />
      </div>
      <div className="shell grid min-h-[80svh] content-end justify-items-start gap-8 pb-20 pt-[45svh] lg:content-center lg:pt-24">
        <h2 id="band-title" className="display display-xl max-w-[11ch]" data-reveal suppressHydrationWarning>
          Show up. Every time.
        </h2>
        <p className="max-w-sm text-bone/80" data-reveal suppressHydrationWarning>
          If you&apos;re ready to commit to the work, tell us about yourself. A coach will be in touch.
        </p>
        <Link href="/apply/" className="btn btn-primary" data-reveal suppressHydrationWarning>
          Apply to train
        </Link>
      </div>
    </section>
  );
}
