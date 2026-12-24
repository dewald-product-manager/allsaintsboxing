"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import { zar } from "@/lib/format";

/** On wide screens in the store, the cart stays in the corner once it holds something: count and total at a glance. */
export function CartPill() {
  const { count, subtotal, setOpen, ready } = useCart();
  const shown = ready && count > 0;
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className={`fixed bottom-6 right-6 z-40 hidden items-center gap-3 rounded-full border border-bone/10 bg-coal/[0.97] py-2.5 pl-4 pr-5 text-[0.95rem] text-bone shadow-[0_18px_50px_-18px_rgb(0_0_0/0.9)] transition-[opacity,transform,background-color] duration-300 ease-out hover:bg-steel lg:flex ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
      aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}, ${zar(subtotal)}`}
      tabIndex={shown ? 0 : -1}
    >
      <ShoppingBag className="h-4 w-4 text-gold" aria-hidden />
      <span>Cart</span>
      <span className="tnum text-mute">{count}</span>
      <span className="tnum font-semibold">{zar(subtotal)}</span>
    </button>
  );
}
