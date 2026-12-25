// How the site is laid out as an app on a phone: which tab a page belongs to, what its title is in the bar,
// and where its back button leads when there is no page of ours behind it in the history.

import { categories } from "@/data/products";

export type TabId = "home" | "train" | "apply" | "store" | "menu";

/** Pages that belong to the Train tab: the programmes, the plans and the way in. */
const TRAIN = [
  "/train/",
  "/boxing-classes-pretoria/",
  "/kids-boxing-pretoria/",
  "/womens-boxing-pretoria/",
  "/private-boxing-coaching-pretoria/",
  "/sparring/",
  "/membership/",
  "/first-session/",
  "/apply/",
];

export function tabFor(pathname: string): TabId {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/store/") || pathname.startsWith("/checkout/")) return "store";
  if (TRAIN.some((p) => pathname.startsWith(p))) return "train";
  return "menu";
}

/** The first screen of each tab: no back button, the logo instead. About, Contact, Terms and Privacy are opened from
 *  the Menu, so like any screen pushed from a menu they get a back button. */
const ROOTS = new Set(["/", "/train/", "/store/"]);
export const isRootScreen = (pathname: string) => ROOTS.has(pathname);

/** Flows that take the whole screen, like a native app's modal: no tab bar, no Apply button in the bar. */
export const isFlow = (pathname: string) => pathname.startsWith("/apply/") || pathname.startsWith("/checkout/");

/** The short title shown in the bar once the page's own heading has scrolled away. */
const TITLES: Record<string, string> = {
  "/train/": "Train",
  "/boxing-classes-pretoria/": "Classes",
  "/kids-boxing-pretoria/": "Juniors",
  "/womens-boxing-pretoria/": "Women",
  "/private-boxing-coaching-pretoria/": "Private",
  "/sparring/": "Sparring",
  "/membership/": "Membership",
  "/first-session/": "First session",
  "/apply/": "Apply",
  "/apply/received/": "Application sent",
  "/about/": "About",
  "/contact/": "Contact",
  "/account/": "Sign in",
  "/terms/": "Terms",
  "/privacy/": "Privacy",
  "/checkout/": "Checkout",
  "/checkout/received/": "Order placed",
  "/store/": "Store",
  "/store/all/": "Shop all",
  "/store/apparel/": "Apparel",
  ...Object.fromEntries(categories.map((c) => [`/store/${c.slug}/`, c.name])),
};

/** A fixed title for the page, or null when the page's own main heading should be used (products, designs). */
export const titleFor = (pathname: string): string | null => TITLES[pathname] ?? null;

/**
 * Where "back" goes when the visitor landed on this page directly: the page above it.
 * A product goes to its category, a category to the store, a programme to the Train tab.
 */
export function parentOf(pathname: string): string {
  if (pathname.startsWith("/apply/received/")) return "/";
  if (pathname.startsWith("/checkout/received/")) return "/store/";
  if (pathname === "/checkout/") return "/store/";
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length >= 2) return `/${parts.slice(0, -1).join("/")}/`;
  if (tabFor(pathname) === "train") return "/train/";
  return "/";
}
