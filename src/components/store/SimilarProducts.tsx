import type { GarmentId } from "@/data/apparel";
import { similarTo } from "@/data/store";
import { Carousel } from "./Carousel";
import { ItemCard } from "./ItemCard";

/** The foot of every store page: more like what's on it, to slide through. */
export function SimilarProducts({
  theme,
  type,
  range,
  except,
  garment,
  title = "Similar products",
}: {
  theme?: string;
  type?: string;
  range?: string;
  except?: string[];
  garment?: GarmentId;
  title?: string;
}) {
  const list = similarTo({ theme, type, range, except });
  if (!list.length) return null;
  return (
    <section className="cv-auto shell border-t border-line py-14 lg:py-20" aria-labelledby="similar-title">
      <h2 id="similar-title" className="display display-md mb-6 flex min-h-11 items-end lg:mb-8">
        {title}
      </h2>
      <Carousel label={title}>
        {list.map((it) => (
          <ItemCard key={it.key} item={it} garment={it.theme === "apparel" ? garment : undefined} sizes="(min-width: 80rem) 18vw, (min-width: 64rem) 23vw, (min-width: 40rem) 31vw, 44vw" />
        ))}
      </Carousel>
    </section>
  );
}
