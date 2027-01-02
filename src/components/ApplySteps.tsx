import { site } from "@/data/site";

const coachNames = site.coaches.map((c) => c.name).join(" or ");

// Every step is taken from the application form and the membership agreement. Add the reply time
// and the cost of the first session here once the academy confirms them.
export const applySteps = [
  { t: "Apply online", b: "Choose a plan, tell us about your training and health, then read and sign the membership documents." },
  { t: "Hear from a coach", b: `${coachNames} reviews your application and contacts you directly.` },
  { t: "Book your first class", b: "Agree on a time with your coach. Bring a towel, clean training clothes and closed shoes." },
  { t: "Membership fees", b: "Nothing is charged until you're accepted. After that it's monthly, in advance, by debit order, EFT or cash." },
];

/** How joining works, in four plain steps: a row of four, or with stack a ruled column (beside the form on Apply). */
export function ApplySteps({ className = "", stack = false }: { className?: string; stack?: boolean }) {
  if (stack)
    return (
      <ol className={`apply-stack ${className}`} aria-label="How joining works">
        {applySteps.map((s, i) => (
          <li key={s.t} data-reveal suppressHydrationWarning style={{ "--d": `${i * 80}ms` } as React.CSSProperties}>
            <h3 className="text-lg font-semibold text-bone">{s.t}</h3>
            <p className="text-bone/70">{s.b}</p>
          </li>
        ))}
      </ol>
    );
  return (
    <ol className={`grid gap-x-8 gap-y-8 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-4 ${className}`} aria-label="How joining works">
      {applySteps.map((s, i) => (
        <li key={s.t} className="grid content-start gap-2" data-reveal suppressHydrationWarning style={{ "--d": `${i * 90}ms` } as React.CSSProperties}>
          <h3 className="font-semibold text-bone">{s.t}</h3>
          <p className="text-bone/70">{s.b}</p>
        </li>
      ))}
    </ol>
  );
}
