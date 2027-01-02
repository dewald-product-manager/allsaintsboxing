import { designCover, pageMeta } from "@/lib/metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SimilarProducts } from "@/components/store/SimilarProducts";
import { StoreBar } from "@/components/store/StoreBar";
import { StoreFilters } from "@/components/store/StoreFilters";
import { ThemeBanner } from "@/components/store/ThemeBanner";
import { designsIn, liveRanges, rangeBySlug, rangePath } from "@/data/apparel";
import { designItemsIn, optionsFor, quickApparel, storeBar, wallOf } from "@/data/store";

export const dynamicParams = false;

export function generateStaticParams() {
  return liveRanges.filter((r) => designsIn(r.slug).length).map((r) => ({ range: r.slug }));
}

export async function generateMetadata({ params }: PageProps<"/store/apparel/[range]">): Promise<Metadata> {
  const { range } = await params;
  const r = rangeBySlug(range);
  if (!r) return {};
  const list = designsIn(r.slug);
  if (!list.length) return {};
  return pageMeta(
    rangePath(r),
    `${r.name} Boxing Clothing`,
    `${r.line} Explore ${list.length} designs on tees, hoodies, shorts and trousers. Collect in Pretoria or order delivery.`,
    designCover(list[0]),
  );
}

/** One apparel range: its banner (a wall of its posters), then its designs, on whichever garment and fit are chosen. */
export default async function RangePage({ params }: PageProps<"/store/apparel/[range]">) {
  const { range } = await params;
  const r = rangeBySlug(range);
  if (!r) notFound();
  const list = designItemsIn(r.slug);
  if (!list.length) notFound();
  return (
    <>
      <div className="pt-[4.75rem] lg:pt-24">
        <ThemeBanner lead id="theme-title" title={r.name} line={r.line} href="#all" cta={`See the ${list.length} designs`} image={`banner-${r.slug}`} tone={r.tone} items={[]} collage={wallOf(r.slug)} />
      </div>
      <StoreBar {...storeBar()} pinned={false} active="apparel" />
      <section id="all" className="scroll-mt-24 pt-6" aria-label={`${r.name} designs`}>
        <StoreFilters items={list} options={optionsFor(list, ["type", "fit"])} quick={quickApparel(list)} label={`${r.name} designs`} />
      </section>
      <SimilarProducts theme="apparel" except={list.map((i) => i.key)} title="Similar products" />
    </>
  );
}
