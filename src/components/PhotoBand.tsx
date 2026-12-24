import { Img } from "./Img";

type Props = {
  name: string;
  alt: string;
  position?: string;
  /** Melt the top and bottom edges into the page's black: deep for a photo whose subject is cut by the top of the frame,
   *  soft for one whose subject sits high in it. */
  fade?: "deep" | "soft";
};

/**
 * A full-width photo between sections, with hard edges (or, with fade, edges that melt into the page) and no text on it. It clears the side rail on desktop
 * and is wide on large screens, a little taller on phones so the subject keeps its size.
 */
export function PhotoBand({ name, alt, position, fade }: Props) {
  return (
    <div className="lg:pl-[var(--rail)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-coal sm:aspect-[16/9] lg:aspect-[21/9]">
        <Img name={name} alt={alt} position={position} sizes="100vw" />
        {fade && (
          <>
            <div className={`melt-down ${fade === "deep" ? "h-[56%]" : "h-[46%]"}`} />
            <div className={`melt-up ${fade === "deep" ? "h-[42%]" : "h-[40%]"}`} />
          </>
        )}
      </div>
    </div>
  );
}
