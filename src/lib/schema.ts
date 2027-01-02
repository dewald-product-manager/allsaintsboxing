// schema.org builders. The gym is an ExerciseGym (a LocalBusiness); programmes are Services
// provided by it; store items are Products with ZAR offers.
import { packages, plans, site } from "@/data/site";
import { programmes } from "@/data/programmes";
import { categoryBySlug, productPath, shipping, type Product } from "@/data/products";
import { imgSrc } from "@/lib/img";
import { productCover } from "@/lib/metadata";
import { fmt, LAST } from "@/lib/hours";
import { BASE } from "@/lib/base";

const abs = (path: string) => (/^https?:/.test(path) ? path : new URL(path.startsWith(BASE + "/") ? path : BASE + path, site.url).toString());
export const GYM_ID = abs("/#gym");

export function gymJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ExerciseGym",
    "@id": GYM_ID,
    name: site.name,
    alternateName: site.shortName,
    url: abs("/"),
    logo: abs("/brand/logo-full-720.webp"),
    ...(site.maps && { hasMap: site.maps }),
    image: [abs(imgSrc("hero-ring")), abs(imgSrc("real-ring")), abs(imgSrc("real-class"))],
    description: `Boxing gym in ${site.locality}, ${site.city} East. Coached classes start hourly from ${site.hours.open} to ${fmt(LAST)} every day.`,
    ...(site.tel && { telephone: site.tel }),
    ...(site.email && { email: site.email }),
    address: {
      "@type": "PostalAddress",
      ...(site.address && { streetAddress: site.address.street, postalCode: site.address.postalCode }),
      addressLocality: `${site.locality}, ${site.city}`,
      addressRegion: site.region,
      addressCountry: site.country,
    },
    ...(site.geo && { geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng } }),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: site.hours.open,
        closes: site.hours.close,
      },
    ],
    priceRange: `R${Math.min(...plans.map((p) => p.price))}–R${Math.max(...plans.map((p) => p.price))} per month`,
    currenciesAccepted: "ZAR",
    paymentAccepted: "Debit order, EFT, Cash",
    areaServed: site.areasServed.map((name) => ({ "@type": "Place", name: `${name}, Pretoria` })),
    ...(site.socials.length && { sameAs: site.socials.map((s) => s.href) }),
    employee: site.coaches.map((c) => ({ "@type": "Person", name: c.name, jobTitle: c.role })),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Boxing memberships",
      itemListElement: plans.map((p) => ({
        "@type": "Offer",
        name: `${p.name} membership, ${p.perWeek} classes a week`,
        price: p.price,
        priceCurrency: "ZAR",
        url: abs("/membership/"),
      })),
    },
  };
}

export function serviceJsonLd(slug: string) {
  const p = programmes.find((x) => x.slug === slug)!;
  const offers =
    slug === "private"
      ? packages.flatMap((k) => [
          { "@type": "Offer", name: `${k.name}, one-to-one`, price: k.solo, priceCurrency: "ZAR", url: abs(p.path + "#packages") },
          { "@type": "Offer", name: `${k.name}, small group per person`, price: k.group, priceCurrency: "ZAR", url: abs(p.path + "#packages") },
        ])
      : plans.map((k) => ({ "@type": "Offer", name: `${k.name} membership`, price: k.price, priceCurrency: "ZAR" }));
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: p.h1,
    serviceType: "Boxing coaching",
    description: p.metaDescription,
    url: abs(p.path),
    provider: { "@id": GYM_ID },
    areaServed: { "@type": "City", name: "Pretoria" },
    offers,
  };
}

export function productJsonLd(product: Product) {
  const cover = productCover(product);
  const url = abs(productPath(product));
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.slug,
    url,
    description: product.mock ? `${product.name} from the ${product.short} boxing apparel collection. Choose your fit, cut, colour and size.` : product.description.join(" "),
    category: categoryBySlug(product.category)?.name,
    ...(cover && { image: [abs(cover.url)] }),
    ...(product.mock && { brand: { "@type": "Brand", name: site.shortName } }),
    offers: {
      "@type": "Offer",
      url,
      price: product.price,
      priceCurrency: "ZAR",
      // No inventory feed is connected. Only publish availability when the shop can verify it.
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "ExerciseGym", "@id": GYM_ID, name: site.name, url: abs("/") },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: shipping.courier.price, currency: "ZAR" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "ZA" },
      },
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.path) })),
  };
}
