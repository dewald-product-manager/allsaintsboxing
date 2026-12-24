import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

/**
 * A round link with its words running around the rim, turning slowly. Gold type on a solid black disc,
 * so it reads wherever it lands. The words are decoration: the link is named by `label`.
 */
export function SpinBadge({ href, label, ring, className = "" }: { href: string; label: string; ring: string; className?: string }) {
  return (
    <Link href={href} aria-label={label} className={`spin-badge group grid aspect-square place-items-center rounded-full ${className}`}>
      <svg viewBox="0 0 200 200" className="col-start-1 row-start-1 h-full w-full" aria-hidden focusable="false">
        <circle cx="100" cy="100" r="99" className="fill-ink" />
        <circle cx="100" cy="100" r="98" fill="none" className="stroke-gold/40" strokeWidth="1.5" />
      </svg>
      {/* The words turn as a whole element of their own, so the turn runs on the compositor: no repaint per frame. */}
      <svg viewBox="0 0 200 200" className="spin-badge-words col-start-1 row-start-1 h-full w-full" aria-hidden focusable="false">
        <defs>
          <path id="spin-badge-rim" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
        </defs>
        <text className="display fill-gold-hi" fontSize="22" dy="7.5">
          <textPath href="#spin-badge-rim" textLength="462" lengthAdjust="spacing">
            {ring}
          </textPath>
        </text>
      </svg>
      <span className="col-start-1 row-start-1 grid h-[38%] w-[38%] place-items-center rounded-full bg-gold-hi text-ink transition-colors duration-500 group-hover:bg-bone">
        <ArrowUpRight className="h-1/2 w-1/2 transition-transform duration-500 group-hover:rotate-45" strokeWidth={2.2} aria-hidden />
      </span>
    </Link>
  );
}
