import type { Metadata } from "next";
import { StoreFacts } from "@/components/ShopHeader";
import { GearFigure } from "@/components/store/GearFigure";
import { SimilarProducts } from "@/components/store/SimilarProducts";
import { StoreBar } from "@/components/store/StoreBar";
import { StoreHero } from "@/components/store/StoreHero";
import { ThemeBanner } from "@/components/store/ThemeBanner";
import { rangeBySlug } from "@/data/apparel";
import { categories, typesIn } from "@/data/products";
import { itemsIn, storeBar, topOf, wallOf } from "@/data/store";

export const metadata: Metadata = {
  title: { absolute: "Boxing Gloves, Guards, Supplements & Apparel South Africa | All Saints Store" },
  description:
    "Boxing gloves, mitts, hand wraps, headgear, mouthguards, supplements and Corner Culture, the first All Saints apparel range, from All Saints Boxing in Pretoria. Collect in Lynnwood or have it couriered.",
  alternates: { canonical: "/store/" },
};

const ctas: Record<string, string> = { gear: "Shop gear", guards: "Shop guards", nutrition: "Shop nutrition" };

/**
 * The store's front: the design titles and the word, the bar (search, themes, filters), then Corner Culture (the first
 * apparel range) as a wall of its posters, kit by where it goes on the body, each kit theme as a banner (its kinds
 * rolling past in type until its photograph exists) with its top items to slide through, and more to look at at the foot.
 */
export default function StorePage() {
  const bar = storeBar();
  const cc = rangeBySlug("corner-culture")!;
  return (
    <>
      <StoreHero>
        <StoreFacts compact />
      </StoreHero>
      <StoreBar {...bar} />
      <ThemeBanner
        id="theme-apparel"
        title={cc.name}
        line="Round one of All Saints apparel: fifteen cut-paper designs on tees, hoodies, shorts and trousers, for men and women."
        href="/store/apparel/"
        cta="See Corner Culture"
        image="banner-corner-culture"
        tone={cc.tone}
        items={topOf(itemsIn("apparel"), 10)}
        collage={wallOf(cc.slug)}
      />
      <GearFigure />
      {categories
        .filter((c) => c.slug !== "apparel")
        .map((c) => (
          <ThemeBanner
            key={c.slug}
            id={`theme-${c.slug}`}
            title={c.name}
            line={c.line}
            href={`/store/${c.slug}/`}
            cta={ctas[c.slug] ?? `Shop ${c.name.toLowerCase()}`}
            image={`banner-${c.slug}`}
            tone={c.tone}
            words={typesIn(c.slug).map((t) => t.name)}
            items={topOf(itemsIn(c.slug))}
          />
        ))}
      <SimilarProducts />
    </>
  );
}
