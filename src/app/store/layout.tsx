import { CartPill } from "@/components/CartPill";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <CartPill />
    </>
  );
}
