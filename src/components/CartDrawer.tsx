"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, Minus, Plus, Trash2, X } from "lucide-react";
import { categories, completeTheKit, productBySlug, productPath, type Product } from "@/data/products";
import { useCart } from "@/lib/cart";
import { zar } from "@/lib/format";
import { haptic } from "@/lib/haptics";
import { closeSheet, sheetHistory, useSheetDrag } from "@/lib/sheet";
import { ProductThumb } from "./ProductImage";

const cartHistory = sheetHistory("cartSheet");

// An empty cart suggests the two things every member needs from day one (the FAQ: wraps and gloves).
const starters = ["training-gloves", "hand-wraps"].map((s) => productBySlug(s)).filter((p): p is Product => Boolean(p));

type Removed = { slug: string; variant?: string; qty: number; name: string };

/**
 * The cart. A drawer from the right on a wide screen; on a phone a sheet that rises from the bottom, as tall as what
 * it holds, which can be dragged down to close. Back closes it either way. Following a link out of it replaces the
 * cart's history step with the new page, so Back from there returns to the page the cart was opened on.
 */
export function CartDrawer() {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const { open, setOpen, lines, subtotal, count, setQty, add } = useCart();
  const [removed, setRemoved] = useState<Removed | null>(null);
  // One thing that goes with what is already in the cart, and isn't in it yet.
  const inCart = new Set(lines.map((l) => l.slug));
  const suggestion = lines.flatMap((l) => completeTheKit(l.product)).find((p) => !inCart.has(p.slug));

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      cartHistory.push();
    }
    if (!open && d.open) closeSheet(d);
  }, [open]);

  useEffect(() => {
    const onPop = () => {
      const d = ref.current;
      if (d?.open && !history.state?.cartSheet) closeSheet(d);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // A new page closes the cart inside the page change itself, so it drops away as the page arrives.
  useLayoutEffect(() => {
    const d = ref.current;
    if (d?.open) d.close();
  }, [pathname]);

  // The undo note goes after a few seconds.
  useEffect(() => {
    if (!removed) return;
    const t = window.setTimeout(() => setRemoved(null), 6000);
    return () => window.clearTimeout(t);
  }, [removed]);

  // Closing by hand (the cross, the backdrop, Escape, a drag) takes back the history step the cart added; the Back
  // that follows plays the exit.
  const dismiss = useCallback(() => {
    if (cartHistory.current()) history.back();
    else closeSheet(ref.current);
  }, []);
  useSheetDrag(ref, dismiss);

  const remove = (slug: string, variant: string | undefined, qty: number, name: string) => {
    haptic();
    setQty(slug, variant, 0);
    setRemoved({ slug, variant, qty, name });
  };

  return (
    <dialog
      ref={ref}
      className="sheet"
      data-lenis-prevent
      aria-label="Your cart"
      onClose={() => setOpen(false)}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        // A click on the backdrop lands on the dialog element itself.
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <div className="sheet-frame flex h-full flex-col">
        <div data-sheet-handle className="sheet-head lg:border-b lg:border-line lg:px-6 lg:py-5">
          <span className="sheet-grabber" aria-hidden />
          <h2 className="display flex items-baseline gap-3 text-[1.85rem] lg:text-3xl">
            Your cart
            {count > 0 && <span className="tnum font-sans text-base font-semibold tracking-normal text-gold-hi normal-case">{count} {count === 1 ? "item" : "items"}</span>}
          </h2>
          <button type="button" onClick={dismiss} className="glass-button h-9 w-9 lg:h-11 lg:w-11 lg:border-0 lg:bg-transparent lg:shadow-none lg:hover:bg-white/5" aria-label="Close cart">
            <X className="h-[1.1rem] w-[1.1rem] lg:h-5 lg:w-5" strokeWidth={2.2} aria-hidden />
          </button>
        </div>

        {removed && (
          <div className="mx-4 mt-2 flex items-center justify-between gap-3 rounded-xl bg-white/[0.06] px-4 py-3 lg:mx-6 lg:mt-4" role="status">
            <p className="small min-w-0 truncate text-bone/85">
              <span className="font-semibold text-bone">{removed.name}</span> removed
            </p>
            <button
              type="button"
              className="small shrink-0 font-semibold text-gold-hi"
              onClick={() => {
                setQty(removed.slug, removed.variant, 0);
                add(removed.slug, removed.variant, removed.qty);
                setRemoved(null);
              }}
            >
              Undo
            </button>
          </div>
        )}

        {lines.length === 0 ? (
          // Empty: the two things every member needs, as tiles that can go straight in, then the store's sections.
          <div data-sheet-scroll className="sheet-scroll grid flex-1 content-start gap-9 overflow-y-auto overscroll-contain px-5 pb-8 pt-6 lg:px-6 lg:pt-8">
            <div className="grid gap-2">
              <p className="text-xl font-semibold text-bone">Nothing in here yet</p>
              <p className="max-w-sm text-bone/70">Every member needs two things from the first session. Start here.</p>
            </div>
            <ul className="grid grid-cols-2 gap-3">
              {starters.map((p) => (
                <li key={p.slug} className="cart-tile">
                  <Link href={productPath(p)} replace className="grid gap-3">
                    <span className="studio relative block aspect-[4/5] overflow-hidden rounded-lg">
                      <ProductThumb product={p} sizes="(min-width: 64rem) 13rem, 45vw" />
                    </span>
                    <span className="grid gap-0.5 pr-10">
                      <span className="font-semibold leading-snug">{p.name}</span>
                      <span className="small tnum text-mute">{p.variants ? "From " : ""}{zar(p.price)}</span>
                    </span>
                  </Link>
                  {p.variants ? (
                    <Link href={productPath(p)} replace className="cart-tile-add" aria-label={`Choose a size of ${p.name}`}>
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  ) : (
                    <button type="button" className="cart-tile-add" onClick={() => (haptic(), add(p.slug))} aria-label={`Add ${p.name} to the cart`}>
                      <Plus className="h-4 w-4" aria-hidden />
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <nav className="grid gap-3" aria-label="Store sections">
              <p className="small text-mute">Or browse</p>
              <ul className="border-t border-line">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/store/${c.slug}/`} replace className="cart-browse">
                      {c.name}
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/store/" replace className="cart-browse">
                    Everything in the store
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        ) : (
          <>
            <ul data-sheet-scroll className="sheet-scroll flex-1 divide-y divide-line overflow-y-auto overscroll-contain px-5 lg:px-6">
              {lines.map((l) => (
                <li key={l.slug + (l.variant ?? "")} className="flex gap-4 py-5">
                  <Link
                    href={productPath(l.product, l.variant)}
                    replace
                    className="studio relative block h-28 w-24 shrink-0 overflow-hidden rounded-lg"
                  >
                    <ProductThumb product={l.product} variant={l.variant} sizes="96px" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <p className="font-semibold leading-snug">{l.product.name}</p>
                      <p className="tnum shrink-0">{zar(l.total)}</p>
                    </div>
                    {l.variantLabel && <p className="small text-mute">{l.variantLabel}</p>}
                    <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                      {/* One stepper: minus turns into a bin at one, so taking the last one out is the same tap. */}
                      <div className="stepper" role="group" aria-label={`Quantity of ${l.product.name}`}>
                        <button
                          type="button"
                          onClick={() => (l.qty > 1 ? (haptic(), setQty(l.slug, l.variant, l.qty - 1)) : remove(l.slug, l.variant, l.qty, l.product.name))}
                          aria-label={l.qty > 1 ? `Remove one ${l.product.name}` : `Remove ${l.product.name}`}
                        >
                          {l.qty > 1 ? <Minus className="h-3.5 w-3.5" aria-hidden /> : <Trash2 className="h-3.5 w-3.5" aria-hidden />}
                        </button>
                        <span className="tnum min-w-7 text-center text-[0.95rem] font-semibold" aria-live="polite">
                          {l.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            haptic();
                            setQty(l.slug, l.variant, l.qty + 1);
                          }}
                          aria-label={`Add one more ${l.product.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden />
                        </button>
                      </div>
                      <button
                        type="button"
                        className="small hover-line"
                        onClick={() => remove(l.slug, l.variant, l.qty, l.product.name)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            {suggestion && (
              <div className="flex items-center gap-4 border-t border-line px-5 py-4 lg:px-6">
                <Link
                  href={productPath(suggestion)}
                  replace
                  className="studio relative block h-16 w-14 shrink-0 overflow-hidden rounded-lg"
                  tabIndex={-1}
                  aria-hidden
                >
                  <ProductThumb product={suggestion} sizes="56px" />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="small text-mute">Goes with it</p>
                  <p className="truncate font-semibold leading-snug">{suggestion.name}</p>
                </div>
                {suggestion.variants ? (
                  <Link href={productPath(suggestion)} replace className="btn btn-line shrink-0 px-4 py-2 text-sm">
                    Choose
                  </Link>
                ) : (
                  <button type="button" onClick={() => add(suggestion.slug)} className="btn btn-line tnum shrink-0 px-4 py-2 text-sm">
                    Add · {zar(suggestion.price)}
                  </button>
                )}
              </div>
            )}
            <div className="sheet-foot grid gap-4 border-t border-line px-5 pt-5 lg:px-6 lg:py-6">
              <div className="flex items-baseline justify-between">
                <span className="text-bone/80">Subtotal</span>
                <span className="display tnum text-[2rem] leading-none">{zar(subtotal)}</span>
              </div>
              <p className="small -mt-2 text-mute">Collect free at the gym in Lynnwood, or choose courier at checkout.</p>
              <Link href="/checkout/" replace className="btn btn-primary group w-full justify-between">
                <span>Checkout</span>
                <span className="flex items-center gap-2">
                  <span className="tnum">{zar(subtotal)}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
              <button type="button" onClick={dismiss} className="small hover-line hidden justify-self-center lg:block">
                Keep shopping
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
