import type { Metadata } from "next";
import { StoreHead } from "@/components/ShopHeader";
import { SimilarProducts } from "@/components/store/SimilarProducts";
import { StoreFilters } from "@/components/store/StoreFilters";
import { categories } from "@/data/products";
import { items, itemsIn, optionsFor, topOf } from "@/data/store";

export const metadata: Metadata = {
  title: { absolute: "Shop All: Boxing Gear, Guards, Nutrition & Apparel | All Saints Store" },
  description: "Everything in the All Saints Boxing store, to search and filter: gloves, mitts, wraps, guards, supplements and apparel. Collect in Lynnwood, Pretoria, or have it couriered.",
  alternates: { canonical: "/store/all/" },
};

/** Everything in the store, to search and filter. The themes are the quick filters. */
export default function AllPage() {
  const quick = categories.map((c) => ({ facet: "theme" as const, id: c.slug, label: c.name, item: topOf(itemsIn(c.slug), 1)[0] }));
  return (
    <>
      <StoreHead title="Shop all" intro="Everything in the store, to search and filter." crumbs={[{ name: "Store", path: "/store/" }, { name: "Shop all", path: "/store/all/" }]} />
      <div className="pt-6">
        <StoreFilters items={items} options={optionsFor(items, ["theme", "type", "range", "price"])} quick={quick} label="Every product" />
      </div>
      <SimilarProducts />
    </>
  );
}
