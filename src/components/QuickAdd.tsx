"use client";

import { Plus } from "lucide-react";
import { useCart } from "@/lib/cart";

export function QuickAdd({ slug, name }: { slug: string; name: string }) {
  const { add } = useCart();
  return (
    <button
      type="button"
      onClick={() => add(slug)}
      className="relative z-10 grid h-10 w-10 place-items-center rounded-full bg-bone text-ink transition-[transform,background-color] hover:scale-105 hover:bg-gold"
      aria-label={`Add ${name} to cart`}
    >
      <Plus className="h-4 w-4" aria-hidden />
    </button>
  );
}
