import { preload } from "react-dom";
import { imgColor, imgSet, imgSrc } from "@/lib/img";

type Props = {
  name: string;
  alt: string;
  sizes?: string;
  className?: string;
  /** The page's main (LCP) photo: loaded first and at high priority. Use on one photo per page at most. */
  priority?: boolean;
  /** CSS object-position, e.g. "50% 30%". */
  position?: string;
  /** Fill the box with the photo's own colour while it loads (default). Off for a figure on the page's own ink, whose
   *  border already is the page: a lighter box would flash a rectangle around him until he arrives. */
  placeholder?: boolean;
  /** Tap to see the photo whole: a button over it opens the photo viewer (PhotoViewer.tsx). */
  zoom?: boolean;
};

/**
 * A pre-sized photo that fills its parent (the parent sets the size and aspect ratio, and must be positioned).
 * AVIF first (about half the bytes of WebP at the large sizes), WebP for browsers without it. Below the fold it waits
 * until it is near the screen; until it arrives the box shows the photo's own darkened colour, not a blank, and the
 * photo then fades in over that colour rather than popping in (Reveals.tsx marks the ones still on their way).
 */
export function Img({ name, alt, sizes = "100vw", className = "", priority, position, placeholder = true, zoom }: Props) {
  const avif = imgSet(name, "avif");
  // React does not preload an <img> inside <picture> by itself, so the main photo asks for its AVIF early here.
  // Browsers that can't show AVIF skip a preload whose type they don't support, so nothing loads twice.
  if (priority) preload(imgSrc(name, "lg").replace(/\.webp(\?|$)/, ".avif$1"), { as: "image", type: "image/avif", imageSrcSet: avif, imageSizes: sizes, fetchPriority: "high" });
  const bg = placeholder && imgColor(name);
  return (
    <>
      {bg && <span aria-hidden className="img-ph" style={{ backgroundColor: bg }} />}
      {/* Reveals.tsx marks a photo still loading (data-fade) as soon as it can, which may be before React has woken
          the section it sits in: that attribute is expected, not a mismatch. */}
      <picture className="img-pic" suppressHydrationWarning>
        <source type="image/avif" srcSet={avif} sizes={sizes} />
        <img
          src={imgSrc(name, "lg")}
          srcSet={imgSet(name)}
          sizes={sizes}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          className={`absolute inset-0 h-full w-full object-cover ${className}`}
          style={position ? { objectPosition: position } : undefined}
        />
      </picture>
      {zoom && <button type="button" data-zoom className="img-zoom" aria-label={alt ? `View larger: ${alt}` : "View photo larger"} />}
    </>
  );
}
