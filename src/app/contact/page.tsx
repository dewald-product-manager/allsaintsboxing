import { pageMeta, photo } from "@/lib/metadata";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactForm } from "@/components/ContactForm";
import { site } from "@/data/site";

export const metadata = pageMeta(
  "/contact/",
  "Contact and Directions to Our Lynnwood Gym",
  `Find ${site.name}${site.address ? ` at ${site.address.street}` : ""} in ${site.locality}, ${site.city}. Get directions, check gym hours or contact a coach.`,
  photo("real-ring", "Inside the All Saints Boxing gym in Lynnwood"),
);

const mapsQuery = encodeURIComponent(
  site.address ? `${site.name}, ${site.address.street}, ${site.locality}, ${site.city}` : `${site.name}, ${site.locality}, ${site.city}`,
);

const icon = "h-[1.1rem] w-[1.1rem]";

export default function ContactPage() {
  return (
    <div className="crown">
      <div className="shell grid gap-14 pb-28 pt-32 lg:grid-cols-12 lg:gap-x-16 lg:pt-40">
        {/* Where, when and how to reach us hold on the left while the form sits on its panel, as on Apply. */}
        <div className="grid content-start gap-8 lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <Breadcrumbs items={[{ name: "Contact", path: "/contact/" }]} />
          <h1 className="display display-xl">
            <span className="line"><span>Find us</span></span>
          </h1>

          <ul className="apply-stack fade-late" aria-label="Visiting the academy">
            <li>
              <h2 className="text-lg font-semibold text-bone">Where</h2>
              <p className="text-bone/75">
                {site.address ? <>{site.address.street}, </> : null}
                {site.locality}, {site.city} East, {site.region}. A short drive from {site.areasServed.slice(1, -1).join(", ")} and{" "}
                {site.areasServed.at(-1)}.
              </p>
            </li>
            <li>
              <h2 className="text-lg font-semibold text-bone">When</h2>
              <p className="tnum text-bone/75">
                {site.hours.open}–{site.hours.close}, every day. Classes hourly, runs at {site.runs.time}, sparring {site.sparring}.
              </p>
            </li>
          </ul>

          <ul className="fade-late grid gap-4" aria-label="Reach the academy">
            <li>
              <a href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`} className="contact-chip" target="_blank" rel="noopener">
                <span className="icon-ring"><MapPin className={icon} strokeWidth={1.75} aria-hidden /></span>
                <span className="grid">
                  <span className="font-semibold">Directions</span>
                  <span className="small text-mute">Open in Google Maps</span>
                </span>
              </a>
            </li>
            {site.phone && (
              <li>
                <a href={`tel:${site.tel}`} className="contact-chip">
                  <span className="icon-ring"><Phone className={icon} strokeWidth={1.75} aria-hidden /></span>
                  <span className="grid">
                    <span className="tnum font-semibold">{site.phone}</span>
                    <span className="small text-mute">Call</span>
                  </span>
                </a>
              </li>
            )}
            {site.whatsapp && (
              <li>
                <a href={`https://wa.me/${site.whatsapp}`} className="contact-chip" target="_blank" rel="noopener">
                  <span className="icon-ring"><MessageCircle className={icon} strokeWidth={1.75} aria-hidden /></span>
                  <span className="grid">
                    <span className="font-semibold">WhatsApp</span>
                    <span className="small text-mute">Message the academy</span>
                  </span>
                </a>
              </li>
            )}
            {site.email && (
              <li>
                <a href={`mailto:${site.email}`} className="contact-chip">
                  <span className="icon-ring"><Mail className={icon} strokeWidth={1.75} aria-hidden /></span>
                  <span className="grid">
                    <span className="font-semibold">{site.email}</span>
                    <span className="small text-mute">Email</span>
                  </span>
                </a>
              </li>
            )}
          </ul>
        </div>

        <div className="apply-panel grid content-start gap-8 lg:col-span-8">
          <div className="grid gap-3">
            <h2 className="display display-md">Send a message</h2>
            <p className="max-w-2xl text-bone/75">
              Questions about classes, juniors or the store. Ready to join? <Link href="/apply/" className="link text-bone">Apply to train</Link> instead.
            </p>
          </div>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
