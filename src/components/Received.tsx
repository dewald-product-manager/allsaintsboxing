"use client";

import { useSearchParams } from "next/navigation";

/** Shows the reference passed in the URL after a successful submission. */
export function Reference({ label }: { label: string }) {
  const ref = useSearchParams().get("ref");
  if (!ref) return null;
  return (
    <p className="text-bone/80">
      {label}: <strong className="tnum font-semibold text-gold">{ref.slice(0, 24)}</strong>
    </p>
  );
}
