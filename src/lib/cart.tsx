"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { productBySlug, type Product } from "@/data/products";

export type CartLine = { slug: string; variant?: string; qty: number };
type Line = CartLine & { product: Product; variantLabel?: string; total: number };

type Cart = {
  lines: Line[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (slug: string, variant?: string, qty?: number) => void;
  setQty: (slug: string, variant: string | undefined, qty: number) => void;
  clear: () => void;
  ready: boolean;
};

const KEY = "asb-cart-v1";
const CartContext = createContext<Cart | null>(null);
const same = (a: CartLine, slug: string, variant?: string) => a.slug === slug && a.variant === variant;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [raw, setRaw] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  // localStorage is only available in the browser, so read it after the first render.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring browser-only state once
      if (Array.isArray(saved)) setRaw(saved.filter((l) => productBySlug(l.slug)));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(raw));
  }, [raw, ready]);

  const add = useCallback((slug: string, variant?: string, qty = 1) => {
    setRaw((prev) => {
      const hit = prev.find((l) => same(l, slug, variant));
      if (hit) return prev.map((l) => (l === hit ? { ...l, qty: Math.min(l.qty + qty, 20) } : l));
      return [...prev, { slug, variant, qty }];
    });
    setOpen(true);
  }, []);

  const setQty = useCallback((slug: string, variant: string | undefined, qty: number) => {
    setRaw((prev) =>
      qty <= 0
        ? prev.filter((l) => !same(l, slug, variant))
        : prev.map((l) => (same(l, slug, variant) ? { ...l, qty: Math.min(qty, 20) } : l)),
    );
  }, []);

  const clear = useCallback(() => setRaw([]), []);

  const value = useMemo<Cart>(() => {
    const lines = raw.flatMap((l) => {
      const product = productBySlug(l.slug);
      if (!product) return [];
      const variantLabel = product.variants?.find((v) => v.id === l.variant)?.label;
      return [{ ...l, product, variantLabel, total: product.price * l.qty }];
    });
    return {
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => n + l.total, 0),
      open,
      setOpen,
      add,
      setQty,
      clear,
      ready,
    };
  }, [raw, open, add, setQty, clear, ready]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
