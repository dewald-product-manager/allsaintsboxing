import { pageMeta, photo } from "@/lib/metadata";
import { StoreHead } from "@/components/ShopHeader";
import { SimilarProducts } from "@/components/store/SimilarProducts";
import { StoreFilters } from "@/components/store/StoreFilters";
import { categories } from "@/data/products";
import { items, itemsIn, optionsFor, topOf } from "@/data/store";

export const metadata = pageMeta(
  "/store/all/",
  "Shop All Boxing Equipment and Clothing",
  "Search the All Saints Boxing catalogue by product, range or price. Compare boxing gear, protective equipment, apparel and supplements.",
  photo("product-hand-wraps", "Boxing hand wraps"),
);

/** Everything in the store, to search and filter. The themes are the quick filters. */
export default function AllPage() {
  const quick = categories.map((c) => ({ facet: "theme" as const, id: c.slug, label: c.name, item: topOf(itemsIn(c.slug), 1)[0] }));
  return (
    <>
      <StoreHead title="Shop all" intro="Search by name or narrow the selection by category, product and price." crumbs={[{ name: "Store", path: "/store/" }, { name: "Shop all", path: "/store/all/" }]} />
      <div className="pt-6">
        <StoreFilters items={items} options={optionsFor(items, ["theme", "type", "range", "price"])} quick={quick} label="Every product" />
      </div>
      <SimilarProducts />
    </>
  );
}
