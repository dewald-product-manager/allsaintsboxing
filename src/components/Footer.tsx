import Link from "next/link";
import { site } from "@/data/site";
import { categories } from "@/data/products";
import { LogoFull } from "./Logo";
import { Mail, Phone } from "lucide-react";
import { SocialIcon } from "./SocialIcon";

const train = [
  { href: "/boxing-classes-pretoria/", label: "Boxing classes" },
  { href: "/kids-boxing-pretoria/", label: "Juniors" },
  { href: "/womens-boxing-pretoria/", label: "Women" },
  { href: "/private-boxing-coaching-pretoria/", label: "Private coaching" },
  { href: "/sparring/", label: "Sparring" },
  { href: "/membership/", label: "Membership & prices" },
];
const academy = [
  { href: "/about/", label: "About the academy" },
  { href: "/apply/", label: "Apply to train" },
  { href: "/first-session/", label: "Your first session" },
  { href: "/contact/", label: "Contact & directions" },
  { href: "/terms/", label: "Membership terms" },
  { href: "/privacy/", label: "Privacy (POPIA)" },
];

export function Footer() {
  return (
    <footer className="cv-auto shell border-t border-line pb-10 pt-20">
      <div className="grid gap-14 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div className="grid content-start gap-6">
          {/* A plain link on purpose: a full page load, so the logo always lands on a fresh home page. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="justify-self-start rounded-sm">
            <LogoFull id="logo-footer" className="logo-glow-strong" />
          </a>
          <p className="max-w-sm text-bone/75">
            A pure boxing gym in {site.locality}, {site.city}. Open {site.hours.open}–{site.hours.close} every day.
          </p>
          {/* Contact: one kind of chip for every way to reach the academy, an icon in a gold ring, then what it is. */}
          <ul className="grid gap-3.5">
            {site.phone && (
              <li>
                <a href={`tel:${site.tel}`} className="contact-chip">
                  <span className="icon-ring"><Phone className="h-[1.1rem] w-[1.1rem]" strokeWidth={1.75} aria-hidden /></span>
                  <span className="grid">
                    <span className="tnum font-semibold">{site.phone}</span>
                    <span className="small text-mute">Call or WhatsApp</span>
                  </span>
                </a>
              </li>
            )}
            {site.email && (
              <li>
                <a href={`mailto:${site.email}`} className="contact-chip">
                  <span className="icon-ring"><Mail className="h-[1.1rem] w-[1.1rem]" strokeWidth={1.75} aria-hidden /></span>
                  <span className="grid">
                    <span className="font-semibold">{site.email}</span>
                    <span className="small text-mute">Email</span>
                  </span>
                </a>
              </li>
            )}
            {site.socials.map((s) => (
              <li key={s.href}>
                <a href={s.href} className="contact-chip" rel="noopener" target="_blank">
                  <span className="icon-ring"><SocialIcon label={s.label} /></span>
                  <span className="grid">
                    <span className="font-semibold">@{s.href.replace(/\/+$/, "").split("/").pop()?.replace(/^@/, "")}</span>
                    <span className="small text-mute">{s.label}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <FooterList title="Train" links={train} />
        <FooterList title="Store" links={categories.map((c) => ({ href: `/store/${c.slug}/`, label: c.name }))} />
        <FooterList title="Academy" links={academy} />
      </div>

      <p className="small mt-16 max-w-3xl text-mute">
        In Lynnwood, Pretoria East. Close to {site.areasServed.slice(1, -1).join(", ")} and {site.areasServed.at(-1)}.
      </p>

      <div className="small mt-8 flex flex-col gap-2 border-t border-line pt-6 text-mute sm:flex-row sm:justify-between">
        <p>
          © {new Date().getFullYear()} {site.name}. Reg. {site.registration}.
        </p>
        <p>Boxing. Nothing else.</p>
      </div>
    </footer>
  );
}

function FooterList({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="mb-5 font-semibold text-gold">{title}</h2>
      <ul className="grid gap-3">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="hover-line">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
