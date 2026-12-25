import type { ReactNode } from "react";

type Props = {
  id: string;
  title: ReactNode;
  intro?: ReactNode;
  /** Under the intro: a link or a note. */
  aside?: ReactNode;
  /** The section's own ground, e.g. "wash border-t border-line". */
  className?: string;
  children: ReactNode;
};

/**
 * One layout for the site's reference lists (house rules, the fine print, packages): on a desktop the heading holds on
 * the left with its intro while ruled rows pass on the right; on a phone, heading then rows. Rows come from
 * LedgerRows, or a LedgerTable for figures.
 */
export function Ledger({ id, title, intro, aside, className = "", children }: Props) {
  return (
    <section className={`py-24 lg:py-36 ${className}`} aria-labelledby={id}>
      <div className="shell grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-x-16">
        <div className="grid content-start gap-5 lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <h2 id={id} className="display display-lg" data-reveal suppressHydrationWarning>{title}</h2>
          {intro && <p className="max-w-xs text-bone/75" data-reveal suppressHydrationWarning>{intro}</p>}
          {aside && <div className="grid justify-items-start gap-3" data-reveal suppressHydrationWarning>{aside}</div>}
        </div>
        <div className="min-w-0 lg:col-span-8">{children}</div>
      </div>
    </section>
  );
}

/** A term set large and its detail beside it, one ruled row each. A pointer fills the term with gold. */
export function LedgerRows({ rows }: { rows: { term: string; body: ReactNode }[] }) {
  return (
    <dl className="ledger">
      {rows.map((r, i) => (
        <div key={r.term} className="ledger-row" data-reveal suppressHydrationWarning style={{ "--d": `${(i % 6) * 60}ms` } as React.CSSProperties}>
          <dt className="display ledger-term">
            {r.term}
            <span aria-hidden className="ledger-fill">{r.term}</span>
          </dt>
          <dd className="max-w-lg text-bone/75">{r.body}</dd>
        </div>
      ))}
    </dl>
  );
}
