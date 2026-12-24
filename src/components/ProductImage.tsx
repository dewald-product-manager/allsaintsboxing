import { designById, lookOfOption } from "@/data/apparel";
import type { Product } from "@/data/products";
import { ApparelMock } from "./ApparelMock";
import { productShots } from "@/lib/product-shots";
import { Img } from "./Img";
import { Star } from "./Star";

/**
 * One of a product's photos (index 0 is the main one) on the studio ground, or a type-only placeholder until the
 * academy supplies a real product shot.
 */
export function ProductThumb({
  product,
  variant,
  sizes = "(min-width: 64rem) 25vw, 50vw",
  priority,
  index = 0,
  contain,
}: {
  product: Product;
  sizes?: string;
  priority?: boolean;
  index?: number;
  /** Show the whole photo inside the box (the full-screen viewer) instead of filling it. */
  contain?: boolean;
  /** The cart line's option: for apparel, the look and size ("women-oversized-bone-m"), shown as that look. */
  variant?: string;
}) {
  const d = product.mock && designById(product.mock.design);
  if (product.mock && d) {
    return <ApparelMock design={d} look={lookOfOption(d.range, product.mock.garment, variant)} sizes={sizes} label={product.name} priority={priority} />;
  }
  const shot = productShots(product)[index];
  if (shot) return <Img name={shot.name} alt={shot.alt} sizes={sizes} priority={priority} placeholder={!contain} className={contain ? "grade !object-contain" : "grade"} />;
  return (
    <div className="studio-empty absolute inset-0 grid place-items-center p-[14%] text-center" role="img" aria-label={`${product.name}, photo coming soon`}>
      <div className="grid justify-items-center gap-[0.9em] text-[clamp(0.9rem,2.4vw,2.2rem)]">
        <Star className="h-[0.9em] w-auto text-gold/70" />
        <span className="display leading-[0.9] text-bone/90">{product.name}</span>
      </div>
    </div>
  );
}
