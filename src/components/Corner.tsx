import Link from "next/link";
import { site } from "@/data/site";
import { Img } from "./Img";

/**
 * "Your corner": the coaches and what members say. Each half appears only once the academy has supplied a real
 * portrait or real reviews, so nothing stands in for a real person or a real quote.
 */
export function Corner() {
  // Once one coach has a real portrait, all of them show; one still to come keeps a lettered card, as on About.
  const coaches = site.coaches.some((c) => c.photo) ? site.coaches : [];
  const reviews = site.reviews.slice(0, 3);
  if (!coaches.length && !reviews.length) return null;

  return (
    <section className="cv-auto relative isolate overflow-hidden [contain-intrinsic-size:auto_1100px]" aria-labelledby="corner-title">
      {/* Mood: an empty ring corner, faded into the black under the heading and the empty left of the section. */}
      <div className="corner-mood" aria-hidden>
        <Img name="corner-ropes" alt="" position="30% 50%" sizes="(min-width: 64rem) 60vw, 100vw" placeholder={false} />
      </div>
      <div className="shell py-20 lg:py-40">
      <div className="grid gap-6 pb-14 lg:grid-cols-12 lg:items-end">
        <h2 id="corner-title" className="display display-xl lg:col-span-6" data-reveal suppressHydrationWarning>Your corner</h2>
        <p className="max-w-sm text-bone/75 lg:col-span-4 lg:col-start-9" data-reveal suppressHydrationWarning>
          The coaches who&rsquo;ll teach you, watch your rounds and tell you when you&rsquo;re ready to spar.
        </p>
      </div>

      {coaches.length > 0 && (
        // Two coaches take the right-hand side under the line beside the title; four fill the row.
        <ul className={`grid gap-8 sm:grid-cols-2 ${coaches.length > 2 ? "lg:grid-cols-4" : "lg:ml-auto lg:w-[58.333%]"}`}>
          {coaches.map((c) => (
            <li key={c.name} className="grid content-start gap-4" data-reveal suppressHydrationWarning>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] bg-steel" data-clip>
                {c.photo ? (
                  <Img name={c.photo} alt={`${c.name}, ${c.role.toLowerCase()} at All Saints Boxing`} className="grade" sizes={coaches.length > 2 ? "(min-width: 64rem) 25vw, 50vw" : "(min-width: 64rem) 30vw, 50vw"} />
                ) : (
                  <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(90%_70%_at_50%_20%,#2a2b30,#121214)]" role="img" aria-label={`Portrait of ${c.name} coming soon`}>
                    <span className="display gold-text text-[clamp(5rem,10vw,9rem)]">{c.name.split(" ")[1]?.[0] ?? c.name[0]}</span>
                  </div>
                )}
              </div>
              <div className="grid gap-1">
                <h3 className="display display-sm">{c.name}</h3>
                <p className="text-mute">{c.role}</p>
                {c.credentials && <p className="text-bone/75">{c.credentials}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}

      {reviews.length > 0 && (
        <div className="mt-20 grid gap-10 border-t border-line pt-12 lg:grid-cols-12">
          {site.google && (
            <p className="lg:col-span-3" data-reveal suppressHydrationWarning>
              <span className="display tnum block text-[clamp(3rem,5vw,4.5rem)] leading-none text-gold">{site.google.rating.toFixed(1)}</span>
              <span className="text-bone/75">
                from {site.google.count} Google reviews.{" "}
                <a href={site.google.href} className="link text-bone" target="_blank" rel="noopener">Read them</a>
              </span>
            </p>
          )}
          <ul className={`grid gap-10 sm:grid-cols-3 ${site.google ? "lg:col-span-9" : "lg:col-span-12"}`}>
            {reviews.map((r) => (
              <li key={r.name} data-reveal suppressHydrationWarning>
                <blockquote className="grid gap-4">
                  <p className="text-lg text-bone">&ldquo;{r.quote}&rdquo;</p>
                  <footer className="text-mute">{r.name}, on Google</footer>
                </blockquote>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Link href="/about/" className="link mt-12 inline-block text-bone">About the academy</Link>
      </div>
    </section>
  );
}
