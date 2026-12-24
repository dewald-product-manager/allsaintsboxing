import type { Metadata } from "next";
import { SimilarProducts } from "@/components/store/SimilarProducts";
import { StoreBar } from "@/components/store/StoreBar";
import { StoreFilters } from "@/components/store/StoreFilters";
import { ThemeBanner } from "@/components/store/ThemeBanner";
import { liveRanges, rangePath } from "@/data/apparel";
import { categoryBySlug } from "@/data/products";
import { designItemsIn, itemsIn, optionsFor, quickApparel, storeBar, wallOf } from "@/data/store";

const c = categoryBySlug("apparel")!;

export const metadata: Metadata = {
  title: { absolute: `${c.metaTitle} | All Saints Store` },
  description: c.metaDescription,
  alternates: { canonical: "/store/apparel/" },
};

/**
 * Apparel: its banner (the first range's posters), then every design to filter by garment and fit. Once more than one
 * range is out, each range gets its own banner between the two.
 */
export default function ApparelPage() {
  const list = itemsIn("apparel");
  const first = liveRanges[0];
  return (
    <>
      <div className="pt-[4.75rem] lg:pt-24">
        <ThemeBanner
          lead
          id="theme-title"
          title="Apparel"
          line={c.intro}
          href="#all"
          cta={`See all ${list.length} designs`}
          image="banner-apparel"
          tone={first?.tone}
          items={[]}
          collage={first ? wallOf(first.slug) : list}
        />
      </div>
      <StoreBar {...storeBar()} pinned={false} active="apparel" />
      {liveRanges.length > 1 &&
        liveRanges.map((r) => (
          <ThemeBanner
            key={r.slug}
            id={`range-${r.slug}`}
            title={r.name}
            line={r.line}
            href={rangePath(r)}
            cta={`See the ${designItemsIn(r.slug).length} designs`}
            image={`banner-${r.slug}`}
            tone={r.tone}
            items={designItemsIn(r.slug).slice(0, 10)}
            collage={wallOf(r.slug)}
          />
        ))}
      <section id="all" className="scroll-mt-24 pt-10" aria-labelledby="all-title">
        <div className="shell mb-6">
          <h2 id="all-title" className="display display-md">
            Every design
          </h2>
        </div>
        <StoreFilters items={list} options={optionsFor(list, ["type", "fit", "range"])} quick={quickApparel(list)} label="Every apparel design" />
      </section>
      <SimilarProducts theme="apparel" except={list.map((i) => i.key)} />
    </>
  );
}
