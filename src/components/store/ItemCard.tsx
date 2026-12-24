import type { FitId, GarmentId } from "@/data/apparel";
import type { StoreItem } from "@/data/store";
import { ProductCard } from "../ProductCard";
import { DesignCard } from "./DesignCard";

/** Any store item as a card: a stocked product, or an apparel design (on the garment and fit asked for, if any). */
export function ItemCard({ item, garment, fit, sizes }: { item: StoreItem; garment?: GarmentId; fit?: FitId; sizes?: string }) {
  return item.kind === "product" ? (
    <ProductCard product={item.product} sizes={sizes} />
  ) : (
    <DesignCard id={item.design} fit={fit ?? item.fit} garment={garment} sizes={sizes} />
  );
}
