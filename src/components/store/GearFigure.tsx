import Link from "next/link";
import { productsIn, types, typesIn } from "@/data/products";
import { gearSpots, typePath } from "@/data/store";
import { Img } from "../Img";
import { TiltFigure } from "./TiltFigure";

/**
 * Shop by where it goes: a boxer in his kit, each piece a point to tap (headgear, mouthguard, gloves, wraps, groin
 * guard), with every kind of gear listed beside it for the things you hold rather than wear. The photo (gear-figure) is
 * the gym's own studio image of a model in full kit, on black lifted to the page's ink so no frame shows around him; see
 * docs/store-assets.md. He is a model, not a member or a coach.
 */
export function GearFigure() {
  const list = [...typesIn("gear"), ...typesIn("guards")].map((t) => ({ ...t, n: productsIn(t.theme, t.id).length })).filter((t) => t.n);
  return (
    // cv-auto: skipped until it nears the screen (its points' rings stop pulsing off screen), and its paint is clipped
    // to the section, so the rings' motion never makes the browser lift the rest of the page into layers.
    <section className="cv-auto shell grid items-center gap-10 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16 lg:py-20" aria-labelledby="gear-fig-title">
      <div className="grid content-start gap-6 lg:order-2">
        <div className="grid gap-3">
          <h2 id="gear-fig-title" className="display display-lg">Kit, head to hands</h2>
          <p className="max-w-md text-bone/75">Tap where it goes. Everything you wear in the ring, and what you train with.</p>
        </div>
        <ul className="grid grid-cols-2 gap-x-6 border-t border-line sm:grid-cols-3 lg:grid-cols-2" aria-label="Gear and guards by kind">
          {list.map((t) => (
            <li key={t.id} className="border-b border-line">
              <Link href={typePath(t.id)} className="group flex items-baseline justify-between gap-3 py-3.5 text-bone/85 transition-colors hover:text-bone">
                <span className="wipe font-semibold">
                  {t.name}
                  <span aria-hidden className="ledger-fill">{t.name}</span>
                </span>
                <span className="tnum text-[0.8rem] text-mute transition-colors group-hover:text-gold">{t.n}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <TiltFigure className="gear-fig relative mx-auto aspect-[3/4] w-full max-w-[30rem] lg:order-1">
        <Img name="gear-figure" alt="A boxer in full kit facing the camera: headgear, mouthguard, wrapped hands, gloves and a groin guard over black shorts" sizes="(min-width: 64rem) 30rem, 90vw" placeholder={false} />
        {gearSpots.map((s) => (
          <Link
            key={s.type}
            href={typePath(s.type)}
            className={`gear-spot absolute z-[1] flex items-center gap-2 ${s.side === "left" ? "flex-row-reverse" : ""}`}
            style={{ "--x": `${s.x}%`, "--y": `${s.y}%` } as React.CSSProperties}
            data-side={s.side}
          >
            <span className="gear-dot relative grid h-7 w-7 shrink-0 place-items-center rounded-full" aria-hidden>
              <span className="h-2 w-2 rounded-full bg-gold" />
            </span>
            <span className="gear-label whitespace-nowrap rounded-full bg-ink/90 px-3 py-1.5 text-[0.85rem] font-semibold text-bone">
              {s.label}
              <span className="sr-only">: shop {types[s.type]?.name.toLowerCase()}</span>
            </span>
          </Link>
        ))}
      </TiltFigure>
    </section>
  );
}
