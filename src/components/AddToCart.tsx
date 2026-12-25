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
 * On a phone a glass pill with the same button docks just above the tab bar whenever the main button is out of view
 * (and slides in beside the tab bar's circle when that tucks away), so adding to the cart is always one thumb away.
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
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio > 0.6), { rootMargin: "0px 0px -160px 0px", threshold: [0, 0.6, 1] });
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

      {/* Phones: the same button, docked by the tab bar, whenever the main one is out of view. */}
      <div className="buy-dock" data-show={!inView} aria-hidden={inView} inert={inView}>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="buy-dock-name truncate text-[0.9rem] font-semibold">{product.name}</p>
          <p className="tnum truncate text-[0.85rem] text-bone/70">
            {chosen ? `${chosen.label} · ` : ""}
            {zar(product.price)}
          </p>
        </div>
        <button type="button" className="btn btn-primary buy-dock-btn shrink-0" onClick={onAdd}>
          {needs ? `Choose ${label}` : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
