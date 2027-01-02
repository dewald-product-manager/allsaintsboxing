import { pageMeta, productCover } from "@/lib/metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SimilarProducts } from "@/components/store/SimilarProducts";
import { StoreBar } from "@/components/store/StoreBar";
import { StoreFilters } from "@/components/store/StoreFilters";
import { ThemeBanner } from "@/components/store/ThemeBanner";
import { categories, categoryBySlug, productsIn, typesIn } from "@/data/products";
import { itemsIn, optionsFor, quickTypes, storeBar, topOf } from "@/data/store";

export const dynamicParams = false;

// Apparel has its own pages (ranges and designs), under /store/apparel/.
export function generateStaticParams() {
  return categories.filter((c) => c.slug !== "apparel").map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/store/[category]">): Promise<Metadata> {
  const { category } = await params;
  const c = categoryBySlug(category);
  if (!c) return {};
  const first = productsIn(c.slug)[0];
  return pageMeta(`/store/${c.slug}/`, c.metaTitle, c.metaDescription, first && productCover(first));
}

/**
 * A theme (gear, guards, nutrition): its banner and top items, the store bar, then every item in it with the kinds as
 * quick filters along the top and the rest of the filters beside the list, and similar products at the foot.
 */
export default async function ThemePage({ params }: PageProps<"/store/[category]">) {
  const { category } = await params;
  const c = categoryBySlug(category);
  if (!c || c.slug === "apparel") notFound();
  const list = itemsIn(c.slug);
  return (
    <>
      <div className="pt-[4.75rem] lg:pt-24">
        <ThemeBanner lead id="theme-title" title={c.name} line={c.intro} href="#all" cta={`See all ${list.length}`} image={`banner-${c.slug}`} tone={c.tone} words={typesIn(c.slug).map((t) => t.name)} items={topOf(list)} />
      </div>
      <StoreBar {...storeBar()} pinned={false} active={c.slug} />
      <section id="all" className="scroll-mt-24 pt-6" aria-labelledby="all-title">
        <div className="shell mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <h2 id="all-title" className="display display-md">All {c.name.toLowerCase()}</h2>
          {c.related && (
            <p className="text-[0.95rem] text-bone/65">
              Training with us? <Link href={c.related} className="link text-bone">See the programme this kit is for</Link>.
            </p>
          )}
        </div>
        <StoreFilters items={list} options={optionsFor(list, ["type", "price"])} quick={quickTypes(list)} label={`All ${c.name.toLowerCase()}`} />
      </section>
      <SimilarProducts theme={c.slug} except={list.map((i) => i.key)} />
    </>
  );
}
