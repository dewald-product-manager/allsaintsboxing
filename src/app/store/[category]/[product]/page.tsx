import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/AddToCart";
import { BackLink } from "@/components/BackLink";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductGrid } from "@/components/ProductGrid";
import { ShopHelp } from "@/components/ShopHeader";
import { SimilarProducts } from "@/components/store/SimilarProducts";
import { categoryBySlug, completeTheKit, productBySlug, productPath, products, shipping } from "@/data/products";
import { zar } from "@/lib/format";
import { imgSrc } from "@/lib/img";
import { JsonLd } from "@/lib/jsonld";
import { productShots } from "@/lib/product-shots";
import { productJsonLd } from "@/lib/schema";
import { absolute } from "@/lib/base";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ category: p.category, product: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/store/[category]/[product]">): Promise<Metadata> {
  const { product: slug } = await params;
  const p = productBySlug(slug);
  if (!p) return {};
  const shot = productShots(p)[0];
  return {
    title: `${p.name}, ${zar(p.price)}`,
    description: `${p.short} ${p.description[0]}`.slice(0, 158),
    alternates: { canonical: productPath(p) },
    openGraph: shot ? { images: [absolute(imgSrc(shot.name))] } : undefined,
  };
}

/**
 * Three columns on a wide screen, after the way a good label shop lays out one piece: what it is and how to look
 * after it on the left, the product large in the middle, the choice and the button on the right. The side columns
 * hold still while the photos scroll. On a phone: photos, then the buy box, then the details.
 */
export default async function ProductPage({ params }: PageProps<"/store/[category]/[product]">) {
  const { category, product: slug } = await params;
  const p = productBySlug(slug);
  const c = categoryBySlug(category);
  if (!p || !c || p.category !== c.slug) notFound();
  const kit = completeTheKit(p);

  const details: [string, React.ReactNode][] = [
    ["About", <div key="a" className="grid gap-3">{p.description.map((d) => <p key={d}>{d}</p>)}</div>],
    [
      "Specifications",
      <dl key="s" className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
        {p.specs.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-mute">{k}</dt>
            <dd className="text-bone">{v}</dd>
          </div>
        ))}
      </dl>,
    ],
    [
      "Delivery and collection",
      <div key="d" className="grid gap-2">
        <p>
          <span className="text-bone">{shipping.collect.label}, free.</span> {shipping.collect.detail}
        </p>
        <p>
          <span className="text-bone">{shipping.courier.label}, {zar(shipping.courier.price)}.</span> {shipping.courier.detail}
        </p>
      </div>,
    ],
  ];

  return (
    <>
      <JsonLd data={productJsonLd(p)} />
      <div className="shell pt-[4.75rem] lg:pt-24">
        <BackLink fallback={`/store/${c.slug}/`} className="-ml-1" />
      </div>
      <section className="shell grid gap-7 pb-20 pt-2 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.5fr)_minmax(0,0.95fr)] lg:gap-12 lg:pt-6 xl:gap-16">
        <div className="lg:order-2">
          <ProductGallery product={p} />
        </div>

        <div className="grid content-start gap-6 lg:sticky lg:gap-7 lg:top-28 lg:order-3 lg:self-start">
          <div className="hidden lg:block">
            <Breadcrumbs items={[{ name: "Store", path: "/store/" }, { name: c.name, path: `/store/${c.slug}/` }, { name: p.name, path: productPath(p) }]} />
          </div>
          <div className="grid gap-3">
            <h1 className="display text-[clamp(2.2rem,3.4vw,3.4rem)] leading-[0.92]">{p.name}</h1>
            <p className="tnum text-xl font-semibold text-gold">{zar(p.price)}</p>
            <p className="text-bone/80">{p.short}</p>
          </div>
          <AddToCart product={p} />
          <p className="small text-mute">
            Collect free at the gym in Lynnwood, or courier anywhere in South Africa for {zar(shipping.courier.price)}.
          </p>
        </div>

        <div className="lg:sticky lg:top-28 lg:order-1 lg:self-start lg:pt-14">
          {details.map(([title, body], i) => (
            <details key={title} className="pdp-detail group border-t border-line last:border-b" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                {title}
                <span className="relative h-3 w-3 shrink-0" aria-hidden>
                  <span className="absolute left-0 top-1/2 h-px w-3 bg-bone/70" />
                  <span className="absolute left-0 top-1/2 h-px w-3 rotate-90 bg-bone/70 transition-transform duration-300 group-open:rotate-0" />
                </span>
              </summary>
              <div className="pb-5 text-[0.95rem] leading-relaxed text-bone/75">{body}</div>
            </details>
          ))}
          <p className="small mt-5 text-mute">
            Not sure what to get? <Link href="/contact/" className="link text-bone/80">Ask a coach</Link>.
          </p>
        </div>
      </section>

      {kit.length > 0 && (
        <section className="shell grid gap-8 border-t border-line py-16 lg:grid-cols-4 lg:gap-4 lg:py-20" aria-labelledby="kit-title">
          <div className="grid content-start gap-3 lg:pr-8">
            <h2 id="kit-title" className="display display-md">Complete the kit</h2>
            <p className="text-bone/70">What you&apos;ll want alongside the {p.name.toLowerCase()}.</p>
          </div>
          <div className="lg:col-span-3">
            <ProductGrid products={kit} morph label={`Kit to go with the ${p.name}`} sizes="(min-width: 64rem) 22vw, (min-width: 48rem) 30vw, 50vw" />
          </div>
        </section>
      )}

      <SimilarProducts type={p.type} theme={p.category} except={[p.slug, ...kit.map((k) => k.slug)]} />

      <ShopHelp />
    </>
  );
}
