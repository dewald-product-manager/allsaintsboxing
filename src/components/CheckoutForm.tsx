"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { shipping, type ShippingId } from "@/data/products";
import { postJson } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { zar } from "@/lib/format";
import { ProductThumb } from "./ProductImage";

export function CheckoutForm() {
  const router = useRouter();
  const { lines, subtotal, clear, ready } = useCart();
  const [method, setMethod] = useState<ShippingId>("collect");
  const [payment, setPayment] = useState<"eft" | "on-collection">("eft");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const delivery = shipping[method].price;
  const total = subtotal + delivery;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSending(true);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await postJson<{ ok: true; ref: string }>("/api/order", {
        ...data,
        shipping: method,
        payment: method === "courier" ? "eft" : payment,
        items: lines.map((l) => ({ slug: l.slug, variant: l.variant, qty: l.qty })),
      });
      clear();
      router.push(`/checkout/received/?ref=${encodeURIComponent(res.ref)}`);
    } catch (err) {
      setError((err as Error).message);
      setSending(false);
    }
  }

  if (!ready) return <div className="min-h-[50vh]" aria-busy="true" />;

  if (lines.length === 0) {
    return (
      <div className="grid justify-items-start gap-6 py-10">
        <p className="lede">Your cart is empty.</p>
        <Link href="/store/" className="btn btn-primary">Browse the store</Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-14 lg:grid-cols-12">
      <div className="grid content-start gap-12 lg:col-span-7">
        <fieldset className="grid gap-5">
          <legend className="display display-sm mb-6">Your details</legend>
          <label className="field">
            <span>Full name</span>
            <input className="input" name="name" required autoComplete="name" maxLength={120} />
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="field">
              <span>Email</span>
              <input className="input" name="email" type="email" required autoComplete="email" maxLength={160} />
            </label>
            <label className="field">
              <span>Cellphone</span>
              <input className="input" name="phone" type="tel" required autoComplete="tel" maxLength={30} />
            </label>
          </div>
        </fieldset>

        <fieldset className="grid gap-3">
          <legend className="display display-sm mb-6">Delivery</legend>
          {(Object.keys(shipping) as ShippingId[]).map((id) => (
            <label key={id} className="choice">
              <input type="radio" name="shippingChoice" value={id} checked={method === id} onChange={() => setMethod(id)} />
              <span className="grid flex-1 gap-1">
                <span className="flex justify-between gap-4 font-semibold">
                  {shipping[id].label}
                  <span className="tnum">{shipping[id].price ? zar(shipping[id].price) : "Free"}</span>
                </span>
                <span className="small text-mute">{shipping[id].detail}</span>
              </span>
            </label>
          ))}
          {method === "courier" && (
            <div className="mt-4 grid gap-5">
              <label className="field">
                <span>Street address</span>
                <input className="input" name="street" required autoComplete="street-address" maxLength={200} />
              </label>
              <div className="grid gap-5 sm:grid-cols-3">
                <label className="field">
                  <span>Suburb</span>
                  <input className="input" name="suburb" required maxLength={80} />
                </label>
                <label className="field">
                  <span>City</span>
                  <input className="input" name="city" required autoComplete="address-level2" maxLength={80} />
                </label>
                <label className="field">
                  <span>Postal code</span>
                  <input className="input" name="postalCode" required autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} />
                </label>
              </div>
            </div>
          )}
        </fieldset>

        <fieldset className="grid gap-3">
          <legend className="display display-sm mb-6">Payment</legend>
          <label className="choice">
            <input type="radio" name="paymentChoice" value="eft" checked={method === "courier" || payment === "eft"} onChange={() => setPayment("eft")} />
            <span className="grid gap-1">
              <span className="font-semibold">EFT</span>
              <span className="small text-mute">We&apos;ll email our bank details and your order reference. Orders are packed once payment clears.</span>
            </span>
          </label>
          {method === "collect" && (
            <label className="choice">
              <input type="radio" name="paymentChoice" value="on-collection" checked={payment === "on-collection"} onChange={() => setPayment("on-collection")} />
              <span className="grid gap-1">
                <span className="font-semibold">Pay when you collect</span>
                <span className="small text-mute">Card or cash at the gym when you pick up your order.</span>
              </span>
            </label>
          )}
        </fieldset>

        <div className="grid gap-5">
          <label className="field">
            <span>Notes (optional)</span>
            <textarea className="input" name="notes" maxLength={1000} placeholder="Sizing questions, collection time…" />
          </label>
          <label className="check">
            <input type="checkbox" name="consent" value="yes" required />
            <span className="text-bone/80">
              I agree that All Saints Boxing may use my details to process this order, as set out in the{" "}
              <Link href="/privacy/" className="link">privacy policy</Link>.
            </span>
          </label>
          <label className="absolute -left-[9999px]" aria-hidden>
            Leave this empty
            <input name="company" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
      </div>

      <aside className="lg:col-span-5" aria-label="Order summary">
        <div className="grid gap-6 rounded-sm border border-line bg-coal p-6 lg:sticky lg:top-24 lg:p-8">
          <h2 className="display display-sm">Order</h2>
          <ul className="grid gap-4">
            {lines.map((l) => (
              <li key={l.slug + (l.variant ?? "")} className="flex items-center gap-4">
                <span className="relative block h-16 w-14 shrink-0 overflow-hidden rounded-sm bg-steel">
                  <ProductThumb product={l.product} variant={l.variant} sizes="56px" />
                </span>
                <span className="grid flex-1">
                  <span className="font-semibold leading-snug">{l.product.name}</span>
                  <span className="small text-mute">
                    {l.variantLabel ? `${l.variantLabel} · ` : ""}Qty {l.qty}
                  </span>
                </span>
                <span className="tnum">{zar(l.total)}</span>
              </li>
            ))}
          </ul>
          <dl className="grid gap-2 border-t border-line pt-5">
            <div className="flex justify-between"><dt className="text-bone/75">Subtotal</dt><dd className="tnum">{zar(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-bone/75">{shipping[method].label}</dt><dd className="tnum">{delivery ? zar(delivery) : "Free"}</dd></div>
            <div className="mt-2 flex items-baseline justify-between border-t border-line pt-4">
              <dt className="font-semibold">Total</dt>
              <dd className="tnum text-2xl font-semibold text-gold">{zar(total)}</dd>
            </div>
          </dl>
          {error && <p className="text-[#f08b91]" role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary w-full" disabled={sending} aria-busy={sending}>
            {sending ? "Placing order…" : `Place order · ${zar(total)}`}
          </button>
          <p className="small text-mute">Prices include VAT where applicable. You won&apos;t be charged online.</p>
        </div>
      </aside>
    </form>
  );
}
