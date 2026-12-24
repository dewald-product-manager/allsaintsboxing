import Link from "next/link";
import { ViewTransition } from "react";
import { productPath, variantSummary, type Product } from "@/data/products";
import { zar } from "@/lib/format";
import { productShots } from "@/lib/product-shots";
import { ProductThumb } from "./ProductImage";
import { QuickAdd } from "./QuickAdd";

type Props = {
  product: Product;
  sizes?: string;
  /** Morph this card's photo into the product page's photo on the way in. One card per product per page. */
  morph?: boolean;
};

/**
 * A product in a grid: the photo on the studio ground (a second photo on hover when there is one), then name, price
 * and what it comes in. The whole card is one link. Products without options can go straight into the cart.
 */
export function ProductCard({ product, sizes = "(min-width: 80rem) 22vw, (min-width: 48rem) 30vw, 50vw", morph }: Props) {
  const alt = productShots(product).length > 1;
  const media = (
    <div className="card-img studio relative aspect-[4/5] overflow-hidden">
      <ProductThumb product={product} sizes={sizes} />
      {alt && (
        <div className="card-alt absolute inset-0" aria-hidden>
          <ProductThumb product={product} sizes={sizes} index={1} />
        </div>
      )}
      <span className="card-tag" aria-hidden>
        View
      </span>
      {!product.variants && (
        <div className="absolute bottom-3 right-3 z-10 opacity-100 transition-opacity duration-300 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100">
          <QuickAdd slug={product.slug} name={product.name} />
        </div>
      )}
    </div>
  );
  const summary = variantSummary(product);

  return (
    <article className="card group relative">
      {morph ? (
        <ViewTransition name={`product-${product.slug}`} share="morph" default="none">
          {media}
        </ViewTransition>
      ) : (
        media
      )}
      {product.isNew && <span className="absolute left-3 top-3 z-[1] text-sm font-semibold text-gold">New</span>}
      {/* A phone's column is narrow: name, then price, then what it comes in, each on its own line.
          From a laptop up, name and price share a line, as on a label. */}
      <div className="mt-3 grid gap-y-0.5 lg:mt-4 lg:grid-cols-[1fr_auto] lg:items-baseline lg:gap-x-4">
        <h3 className="text-[0.95rem] font-semibold leading-snug lg:text-base">
          <Link href={productPath(product)} className="outline-none after:absolute after:inset-0 after:z-[2] after:content-[''] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-gold">
            {product.name}
          </Link>
        </h3>
        <p className="tnum text-[0.95rem] text-bone/85 lg:text-base lg:font-semibold lg:text-bone">{zar(product.price)}</p>
        <p className="small truncate text-mute lg:col-span-2">{summary || product.short}</p>
      </div>
    </article>
  );
}
