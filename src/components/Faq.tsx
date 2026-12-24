import { Plus } from "lucide-react";

/**
 * Native details/summary: works without JavaScript and is fully keyboard accessible. Styled as the ledger lists are
 * (globals.css, "FAQ"): a gold copy of the question wipes across it under the pointer and stays while it is open, and
 * where the browser can animate to auto height the answer slides open instead of jumping.
 */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="border-t border-line">
      {items.map((f) => (
        <details key={f.q} className="faq">
          <summary className="faq-q">
            <span className="faq-text">
              {f.q}
              <span aria-hidden className="ledger-fill">{f.q}</span>
            </span>
            <span className="faq-icon" aria-hidden>
              <Plus className="h-4 w-4" strokeWidth={1.75} />
            </span>
          </summary>
          <p className="faq-a">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
