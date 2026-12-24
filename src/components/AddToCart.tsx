"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Product } from "@/data/products";
import { useCart } from "@/lib/cart";
import { zar } from "@/lib/format";

/**
 * The buy box's controls: options as buttons (never a dropdown, so every choice is visible at once), then one
 * full-width button. Quantity is changed in the cart.
 *
 * A size or a glove weight is never chosen for the visitor: a pre-picked size is the one people forget to change.
 * Until one is chosen the button says what is missing, and pressing it points at the choice instead of failing.
 * A colour or a flavour starts on the first one, which is a fair default.
 *
 * On a phone a slim bar with the same button stays at the foot of the screen whenever the main button is out of
 * view, so adding to the cart is always one thumb away.
 */
export function AddToCart({ product }: { product: Product }) {
  const { add } = useCart();
  const v = product.variants;
  const mustChoose = Boolean(v && v.length > 1 && (product.variantLabel === "Size" || product.variantLabel === "Weight"));
  const [variant, setVariant] = useState<string | undefined>(mustChoose ? undefined : v?.[0]?.id);
  const [missing, setMissing] = useState(false);
  const [inView, setInView] = useState(true);
  const button = useRef<HTMLButtonElement>(null);
  const picker = useRef<HTMLFieldSetElement>(null);
  const hintId = useId();
  const chosen = v?.find((x) => x.id === variant);
  const label = product.variantLabel?.toLowerCase() ?? "option";
  const needs = Boolean(v && !variant);

  useEffect(() => {
    const el = button.current;
    if (!el) return;
    // The foot of the screen, where the bar itself sits, doesn't count: a button peeking in there can't be pressed.
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio > 0.6), { rootMargin: "0px 0px -84px 0px", threshold: [0, 0.6, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onAdd = () => {
    if (needs) {
      setMissing(true);
      const box = picker.current;
      box?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      box?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
      return;
    }
    add(product.slug, variant, 1);
  };

  return (
    <div className="grid gap-6">
      {v && (
        <fieldset ref={picker} className="grid scroll-mt-32 gap-3" aria-describedby={missing && needs ? hintId : undefined}>
          <legend className="mb-3 flex w-full items-baseline justify-between gap-4">
            <span className="text-mute">
              {product.variantLabel}
              {chosen && (
                <>
                  : <span className="text-bone">{chosen.label}</span>
                </>
              )}
            </span>
            {missing && needs && (
              <span id={hintId} className="text-[0.9rem] font-semibold text-gold-hi" role="alert">
                Choose a {label} first
              </span>
            )}
          </legend>
          <div className="flex flex-wrap gap-2">
            {v.map((x) => (
              <label
                key={x.id}
                className={`grid min-h-12 min-w-[4.25rem] cursor-pointer place-items-center whitespace-nowrap rounded-full border px-4 text-[0.95rem] transition-colors duration-200 hover:border-bone/45 has-[:checked]:border-bone has-[:checked]:bg-bone has-[:checked]:text-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold ${
                  missing && needs ? "border-gold/70" : "border-line"
                }`}
              >
                <input
                  type="radio"
                  name={`variant-${product.slug}`}
                  value={x.id}
                  checked={variant === x.id}
                  onChange={() => {
                    setVariant(x.id);
                    setMissing(false);
                  }}
                  className="sr-only"
                />
                {x.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <button ref={button} type="button" className="btn btn-primary w-full justify-center" onClick={onAdd}>
        {needs ? `Choose a ${label}` : "Add to cart"} <span aria-hidden>·</span> <span className="tnum">{zar(product.price)}</span>
      </button>

      {/* Phones: the same button at the foot of the screen whenever the main one is out of view. */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-coal/[0.97] px-[var(--gutter)] pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 transition-transform duration-300 ease-out lg:hidden ${
          inView ? "translate-y-full" : "translate-y-0"
        }`}
        aria-hidden={inView}
        inert={inView}
      >
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold leading-tight">{product.name}</p>
            <p className="small tnum truncate text-mute">
              {chosen ? `${chosen.label} · ` : ""}
              {zar(product.price)}
            </p>
          </div>
          <button type="button" className="btn btn-primary shrink-0" onClick={onAdd}>
            {needs ? `Choose ${label}` : "Add to cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
