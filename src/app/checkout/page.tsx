import type { Metadata } from "next";
import { CheckoutForm } from "@/components/CheckoutForm";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="shell pb-28 pt-32 lg:pt-40">
      <h1 className="display display-xl mb-14">Checkout</h1>
      <CheckoutForm />
    </div>
  );
}
