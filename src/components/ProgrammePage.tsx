import Link from "next/link";
import { programmes, runs, type Programme } from "@/data/programmes";
import { faqs, packages, site } from "@/data/site";
import { zar } from "@/lib/format";
import { JsonLd } from "@/lib/jsonld";
import { serviceJsonLd } from "@/lib/schema";
import { Breadcrumbs } from "./Breadcrumbs";
import { Faq } from "./Faq";
import { Img } from "./Img";
import { imgRatio } from "@/lib/img";
import { Ledger } from "./Ledger";
import { ApplyBand } from "./ApplyBand";

export function ProgrammePage({ p }: { p: Programme }) {
  const siblings = programmes.filter((x) => x.slug !== p.slug);
  return (
    <>
      <JsonLd data={serviceJsonLd(p.slug)} />

      <section className="grid min-h-[100svh] lg:grid-cols-2">
        <div className="relative order-1 min-h-[62svh] overflow-hidden lg:order-2 lg:min-h-0">
          <div className="slow-zoom absolute inset-0">
            <Img name={p.image} alt={p.imageAlt} priority sizes="(min-width: 64rem) 50vw, 100vw" position={p.imagePosition} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent lg:bg-gradient-to-r" />
        </div>
        <div className="shell order-2 grid content-end gap-8 pb-14 pt-10 lg:order-1 lg:pb-20 lg:pt-36">
          <Breadcrumbs items={[{ name: p.name, path: p.path }]} />
          <h1 className="display text-[clamp(2.6rem,4.8vw,5rem)]">
            <span className="line"><span>{p.h1}</span></span>
          </h1>
          <p className="lede fade-late max-w-lg text-bone/85">{p.summary}</p>
          <div className="fade-late flex flex-wrap gap-3">
            <Link href="/apply/" className="btn btn-primary">Apply to train</Link>
            <Link href={p.slug === "private" ? "#packages" : "/membership/"} className="btn btn-line">{p.slug === "private" ? "Coaching prices" : "Membership prices"}</Link>
          </div>
        </div>
      </section>

      {/* What it is: one large statement across the page; under a hairline, the quieter detail and who it's for side by
          side, so the two columns start on the same line and nothing floats. */}
      <section className="shell py-24 lg:py-36">
        <p className="intro-statement" data-reveal suppressHydrationWarning>{p.intro[0]}</p>
        <div className="mt-14 grid gap-12 border-t border-line pt-10 lg:mt-20 lg:grid-cols-12 lg:gap-x-16 lg:pt-12">
          <div className="grid content-start gap-5 lg:col-span-5">
            {p.intro.slice(1).map((t, i) => (
              <p key={i} className="max-w-lg text-bone/75" data-reveal suppressHydrationWarning style={{ "--d": `${i * 100}ms` } as React.CSSProperties}>
                {t}
              </p>
            ))}
          </div>
          <div className="lg:col-span-6 lg:col-start-7" data-reveal suppressHydrationWarning style={{ "--d": "100ms" } as React.CSSProperties}>
            <h2 className="mb-5 font-semibold text-gold">Who it&apos;s for</h2>
            <ul className="for-list">
              {p.forWho.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {p.gallery && (
        // Photos sit edge to edge at the same size, with hard edges and no words on them. A single photo runs the
        // full width: tall on phones, a wide band on bigger screens.
        <div className={`grid gap-1 lg:pl-[var(--rail)] ${p.gallery.length > 1 ? "sm:grid-cols-2" : ""}`}>
          {p.gallery.map((g) => (
            <div key={g.name} className={`relative overflow-hidden bg-coal ${p.gallery!.length > 1 ? "aspect-[4/5]" : "aspect-[4/5] sm:aspect-[16/9]"}`} data-clip>
              <Img zoom name={g.name} alt={g.alt} position={g.position} sizes={p.gallery!.length > 1 ? "(min-width: 40rem) 50vw, 100vw" : "100vw"} />
            </div>
          ))}
        </div>
      )}

      <section className="border-y border-line wash py-24 lg:py-32" aria-labelledby="session-title">
        <div className="shell">
          <h2 id="session-title" className="display display-lg mb-14" data-reveal suppressHydrationWarning>
            {p.slug === "sparring" ? "How sparring works" : p.slug === "private" ? "How it works" : "A typical session"}
          </h2>
          <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {p.session.map((s, i) => (
              <li key={s.title} className="grid content-start gap-3 border-t border-bone/25 pt-5" data-reveal suppressHydrationWarning style={{ "--d": `${i * 80}ms` } as React.CSSProperties}>
                <h3 className="display display-sm">{s.title}</h3>
                <p className="text-bone/75">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="shell grid gap-12 py-24 lg:grid-cols-12 lg:py-36">
        {/* Phones: the photo runs edge to edge, tall if the photo is, melting into the page only at top and bottom so
            no face is lost to the fade. Wider: an oval melt beside the words. */}
        <div
          className={`melt-frame relative -mx-[var(--gutter)] overflow-hidden lg:col-span-7 lg:mr-0 lg:-ml-[4vw] lg:aspect-[4/3] ${(imgRatio(p.detailImage) ?? 1.33) < 1 ? "aspect-[4/5]" : "aspect-[4/3]"}`}
          data-clip
        >
          <Img zoom name={p.detailImage} alt={p.detailAlt} position={p.detailPosition} sizes="(min-width: 64rem) 62vw, 100vw" />
        </div>
        <div className="grid content-end gap-8 lg:col-span-4 lg:col-start-9">
          <div data-reveal suppressHydrationWarning>
            <h2 className="mb-5 font-semibold text-gold">When</h2>
            <ul className="grid gap-3">
              {p.when.map((w) => (
                <li key={w} className="display display-sm">{w}</li>
              ))}
            </ul>
            {p.slug !== "private" && (
              <Link href="/train/#schedule" className="link mt-5 inline-block text-bone">View the weekly timetable</Link>
            )}
          </div>
          <p className="text-bone/75" data-reveal suppressHydrationWarning>
            {p.priceNote}{" "}
            <Link href="/membership/" className="link text-bone">See all prices</Link>
          </p>
        </div>
      </section>

      {p.slug === "private" && <PackagesTable />}
      {p.slug === "classes" && <Runs />}
      {p.slug === "sparring" && (
        <section className="shell pb-24 lg:pb-32">
          <div className="grid gap-6 rounded-sm border border-line p-8 lg:grid-cols-[1fr_auto] lg:items-center lg:p-12">
            <div>
              <h2 className="display display-md">Gear up before you spar</h2>
              <p className="mt-3 max-w-xl text-bone/75">
                Headgear, mouthguard, groin guard and 16 oz sparring gloves. You can order everything online and collect it at the gym.
              </p>
            </div>
            <Link href="/store/guards/" className="btn btn-primary justify-self-start">Shop guards</Link>
          </div>
        </section>
      )}

      <Ledger
        id="pq-title"
        title="Questions"
        intro={<>The things people ask before they start. Still unsure? <Link href="/contact/" className="link text-bone">Ask a coach</Link>.</>}
        className="border-t border-line"
      >
        <Faq items={p.faqIds.map((i) => faqs[i])} />
      </Ledger>

      <nav className="shell border-t border-line py-16" aria-label="Other programmes">
        <h2 className="mb-8 font-semibold text-gold">Other ways to train</h2>
        <ul className="flex flex-wrap gap-x-10 gap-y-4">
          {siblings.map((s) => (
            <li key={s.slug}>
              <Link href={s.path} className="wipe display display-sm text-bone/80">
                {s.name}
                <span aria-hidden className="ledger-fill">{s.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <ApplyBand />
    </>
  );
}

export function PackagesTable() {
  return (
    <Ledger
      id="packages-title"
      title="Packages"
      intro="Once-off packages, billed when booked. Group prices are per person, for two to four people."
      className="scroll-mt-20"
    >
      <div id="packages" className="-mt-2 overflow-x-auto">
        <table className="ledger-table w-full border-collapse text-left">
          <thead>
            <tr>
              <th scope="col">Package</th>
              <th scope="col" className="whitespace-nowrap text-right">One-on-one</th>
              <th scope="col" className="text-right">Small group, per person</th>
            </tr>
          </thead>
          <tbody>
            {packages.map((k) => (
              <tr key={k.id} className="ledger-row-t" data-reveal suppressHydrationWarning>
                <th scope="row" className="display ledger-term">
                  <span className="ledger-name">
                    {k.name}
                    <span aria-hidden className="ledger-fill">{k.name}</span>
                  </span>
                </th>
                <td className="display tnum ledger-price text-right text-gold-hi">{zar(k.solo)}</td>
                <td className="display tnum ledger-price text-right">{zar(k.group)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Ledger>
  );
}

function Runs() {
  return (
    // The runners crest a black hill at the foot of the photo; the words sit below on the same black, so the
    // hill runs straight into the page and no text ever lands on the bright sky.
    <section id="runs" className="bg-ink">
      <div className="lg:pl-[var(--rail)]">
        <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/9] lg:aspect-[21/9]">
          <Img name={runs.image} alt={runs.imageAlt} position="50% 72%" sizes="100vw" />
          <div className="melt-down h-[48%]" />
          <div className="melt-up h-[38%]" />
        </div>
      </div>
      <div className="shell grid gap-6 pb-24 pt-4 lg:pb-32">
        <h2 className="display display-xl">Roadwork at {site.runs.time}</h2>
        <p className="max-w-md text-lg text-bone/80">
          A {site.runs.distances.join(" or ")} run leaves the gym every evening at {site.runs.time}. Included where your plan provides it.
        </p>
      </div>
    </section>
  );
}
