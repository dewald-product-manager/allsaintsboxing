import Link from "next/link";
import { categories, products, shipping } from "@/data/products";
import { zar } from "@/lib/format";
import { site } from "@/data/site";
import { Breadcrumbs, type Crumb } from "./Breadcrumbs";
import { Img } from "./Img";
import { Star } from "./Star";
import { WhatsAppLink } from "./WhatsAppLink";

const count = (slug: string) => (slug ? products.filter((p) => p.category === slug).length : products.length);

/** The category pills, each with how many products it holds. Floats over the grid and stays in reach. */
export function CategoryNav({ active }: { active?: string }) {
  const items = [{ slug: "", name: "All" }, ...categories];
  return (
    <nav
      aria-label="Store categories"
      className="no-scrollbar pointer-events-auto flex w-max max-w-full gap-1 overflow-x-auto rounded-full border border-bone/10 bg-coal/[0.97] p-1.5 shadow-[0_18px_50px_-18px_rgb(0_0_0/0.85)]"
    >
      {items.map((c) => {
        const current = (active ?? "") === c.slug;
        return (
          <Link
            key={c.slug || "all"}
            href={c.slug ? `/store/${c.slug}/` : "/store/"}
            aria-current={current ? "page" : undefined}
            className={`flex shrink-0 items-baseline gap-1.5 rounded-full px-4 py-2 text-[0.95rem] transition-colors duration-300 sm:px-5 ${
              current ? "bg-gold text-ink" : "text-bone/80 hover:bg-bone/[0.07] hover:text-bone"
            }`}
          >
            {c.name}
            <span className={`tnum text-[0.75rem] ${current ? "text-ink/60" : "text-mute"}`}>{count(c.slug)}</span>
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * The top of every store page, after an editorial label: one big word (the page's name) across the page, a fine gold
 * rule, then a short line and the three facts people check first. Kept short on a phone, so the products start on
 * the first screen.
 */
export function StoreHead({ title, intro, crumbs, children }: { title: string; intro: string; crumbs: Crumb[]; children?: React.ReactNode }) {
  // Sized so the word fills the width it can on a phone without breaking, and stays a headline on a wide screen.
  const fit = { "--n": Math.max(title.length, 5) } as React.CSSProperties;
  return (
    <section className="shell pb-2 pt-[6.5rem] lg:pb-4 lg:pt-32">
      {/* Phones have the category bar just below; the trail is for wide screens (and search engines, either way). */}
      <div className="hidden lg:block">
        <Breadcrumbs items={crumbs} />
      </div>
      <h1 className="store-word display lg:mt-6" style={fit}>
        <span className="line"><span>{title}</span></span>
      </h1>
      <div className="mt-4 grid gap-4 border-t border-gold/35 pt-4 lg:mt-6 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] lg:gap-x-10 lg:pt-5">
        <div className="fade-late grid content-start gap-2">
          <p className="max-w-md text-bone/80 lg:text-[1.05rem]">{intro}</p>
          {children}
        </div>
        <StoreFacts />
      </div>
    </section>
  );
}

/** Delivery and payment, said once, near the top: what it costs to get the kit is the first thing people check. */
export function StoreFacts({ compact }: { compact?: boolean }) {
  const facts: [string, string][] = [
    [shipping.collect.label, "Free, in Lynnwood"],
    ["Courier", `Anywhere in South Africa, ${zar(shipping.courier.price)}`],
    ["Pay", "By EFT, or when you collect"],
  ];
  return (
    <dl className={`fade-late flex flex-wrap gap-x-5 gap-y-1 text-[0.9rem] lg:text-[0.95rem] ${compact ? "lg:grid lg:grid-cols-3 lg:gap-x-10" : "lg:contents"}`}>
      {facts.map(([k, v]) => (
        <div key={k} className="lg:grid lg:content-start lg:gap-1">
          <dt className="inline font-semibold text-bone lg:block">{k}<span className="lg:hidden">,</span> </dt>
          <dd className="inline text-bone/65 lg:block">
            <span className="lg:hidden">{v.replace(/^Anywhere in South Africa, /, "")}</span>
            <span className="hidden lg:inline">{v}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * A tile in the product grid about collecting at the gym: the real gym in the photo, the facts on solid gold.
 * Wide on a phone (photo beside the words), one product's size on a wider screen (photo above the words).
 */
export function CollectTile() {
  return (
    <li className="col-span-2 md:col-span-1">
      <div className="grid h-full grid-cols-[2fr_3fr] overflow-hidden md:grid-cols-1 md:grid-rows-[minmax(0,1fr)_auto]">
        <div className="relative min-h-[13rem] md:min-h-0">
          <Img name="real-ring" alt="The ring at All Saints Boxing in Lynnwood" sizes="(min-width: 48rem) 25vw, 40vw" className="grade" position="50% 40%" />
        </div>
        <div className="grid content-start gap-2 bg-gold p-5 text-ink lg:p-6">
          <h2 className="display text-[1.7rem] leading-[0.9] lg:text-[2rem]">Collect at the gym</h2>
          <p className="text-[0.9rem] leading-snug text-ink/80">
            Order here, pick it up before or after class in Lynnwood, Pretoria. No charge.
          </p>
          <p className="text-[0.9rem] font-semibold">
            Open every day, <span className="tnum whitespace-nowrap">{site.hours.open}–{site.hours.close}</span>
          </p>
        </div>
      </div>
    </li>
  );
}

/** The close of every store grid: a person to ask, not a sales line. */
export function AskTile() {
  return (
    <li className="col-span-2 md:col-span-1">
      <div className="grid h-full content-between gap-8 border border-line bg-coal p-6 lg:p-7">
        <Star className="h-6 w-6 text-gold" />
        <div className="grid gap-3">
          <h2 className="display display-sm">Not sure what to get?</h2>
          <p className="text-[0.95rem] text-bone/70">
            Ask a coach at your next class. They&apos;ll tell you which glove weight suits you, and what you can skip for now.
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
            <WhatsAppLink text="Hi, I have a question about kit from the All Saints store." label="Ask on WhatsApp" className="btn btn-primary" />
            <Link href="/contact/" className="btn btn-line">Send us a message</Link>
          </div>
        </div>
      </div>
    </li>
  );
}

/** The close of a product page: a person to ask, not a sales line. */
export function ShopHelp() {
  return (
    <section className="shell grid gap-6 border-t border-line py-20 md:grid-cols-[1fr_auto] md:items-end" aria-labelledby="store-help">
      <div className="grid max-w-xl gap-3">
        <h2 id="store-help" className="display display-md">Not sure what to get?</h2>
        <p className="text-bone/75">
          Ask a coach at your next class. They&apos;ll tell you which glove weight suits you, and what you can skip for now.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <WhatsAppLink text="Hi, I have a question about kit from the All Saints store." label="Ask on WhatsApp" />
        <Link href="/contact/" className="btn btn-line">Send us a message</Link>
      </div>
    </section>
  );
}
