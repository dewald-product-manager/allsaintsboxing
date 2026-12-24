import { designById, lookFor, mockSet, mockSrc, type Design, type Look } from "@/data/apparel";

/**
 * A design as it's worn: the finished photograph for one look (fit, garment, cut, colour), 4:5, filling its box.
 * The look asked for falls back to the nearest one the range has (women's trousers come in black only, for one).
 * AVIF at 600 or 1200 pixels, whichever the box needs, with a 600 WebP for browsers without AVIF.
 */
export function ApparelMock({
  design,
  look,
  sizes = "(min-width: 80rem) 22vw, (min-width: 48rem) 30vw, 50vw",
  priority,
  label,
}: {
  design: Design | string;
  look?: Partial<Look>;
  sizes?: string;
  priority?: boolean;
  /** Alt text. Leave out where a name beside it already says what it is. */
  label?: string;
}) {
  const d = typeof design === "string" ? designById(design) : design;
  if (!d) return null;
  const l = lookFor(d.range, look);
  return (
    <picture className="mock absolute inset-0">
      <source type="image/avif" srcSet={mockSet(d, l)} sizes={sizes} />
      <img
        src={mockSrc(d, l, 600, "webp")}
        alt={label ?? ""}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
    </picture>
  );
}
