"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";

/** Session key holding the path of the page visited before this one. Written by SiteChrome on every navigation. */
export const FROM_KEY = "asb:from";

/**
 * "Back" on a product page. When the visitor arrived from another page of the site, it steps back in history,
 * so the store returns as they left it: same category, same sort, same place on the page. When they landed here
 * directly (a search result, a shared link), there is nothing to go back to, so it opens the product's category.
 */
export function BackLink({ fallback, className = "" }: { fallback: string; className?: string }) {
  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // new tab etc.: keep the link
    let from = "";
    try { from = sessionStorage.getItem(FROM_KEY) ?? ""; } catch {}
    if (from && from !== location.pathname) {
      e.preventDefault();
      history.back();
    }
  };

  return (
    <Link
      href={fallback}
      onClick={onClick}
      className={`group inline-flex min-h-11 items-center gap-2 font-semibold text-bone/80 transition-colors hover:text-bone ${className}`}
    >
      <span className="grid h-9 w-9 place-items-center rounded-full border border-line transition-colors group-hover:border-gold/60 group-hover:text-gold-hi">
        <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" strokeWidth={2} aria-hidden />
      </span>
      Back
    </Link>
  );
}
