import Link from "next/link";
import { designById, designPath, garments, lookFor, lookParams, lowestPrice, rangeBySlug, type FitId, type GarmentId } from "@/data/apparel";
import { zar } from "@/lib/format";
import { ApparelMock } from "../ApparelMock";

/**
 * An apparel design in a grid or a carousel: the design worn, on a tee (or the garment the shopper filtered for), its
 * name, its range and the price. On a mouse the same piece in bone fades in. The link opens the viewer on that look.
 */
export function DesignCard({
  id,
  fit,
  garment,
  sizes = "(min-width: 80rem) 22vw, (min-width: 48rem) 30vw, 50vw",
}: {
  id: string;
  fit: FitId;
  garment?: GarmentId;
  sizes?: string;
}) {
  const d = designById(id);
  if (!d) return null;
  const look = lookFor(d.range, { fit, garment: garment ?? "tee" });
  const bone = lookFor(d.range, { ...look, colour: "bone" });
  const href = `${designPath(d)}${lookParams(look)}`;
  return (
    <article className="card group relative">
      <div className="card-img studio relative aspect-[4/5] overflow-hidden">
        <ApparelMock design={d} look={look} sizes={sizes} />
        {bone.colour !== look.colour && (
          <div className="card-alt absolute inset-0 hidden lg:block" aria-hidden>
            <ApparelMock design={d} look={bone} sizes={sizes} />
          </div>
        )}
        <span className="card-tag" aria-hidden>
          View
        </span>
      </div>
      <div className="mt-3 grid gap-y-0.5 lg:mt-4 lg:grid-cols-[1fr_auto] lg:items-baseline lg:gap-x-4">
        <h3 className="text-[0.95rem] font-semibold leading-snug lg:text-base">
          <Link href={href} className="outline-none after:absolute after:inset-0 after:z-[2] after:content-[''] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-gold">
            {d.name}
          </Link>
        </h3>
        <p className="tnum text-[0.95rem] text-bone/85 lg:text-base lg:font-semibold lg:text-bone">
          {garment ? zar(garments[garment].price) : <>From {zar(lowestPrice)}</>}
        </p>
        <p className="small truncate text-mute lg:col-span-2">{rangeBySlug(d.range)?.name}</p>
      </div>
    </article>
  );
}
