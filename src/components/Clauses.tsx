import type { Clause } from "@/data/legal";

export function Clauses({ clauses, id, title, intro }: { clauses: Clause[]; id: string; title: string; intro?: string }) {
  return (
    <section id={id} className="grid gap-10 border-t border-line py-16 lg:grid-cols-12" aria-labelledby={`${id}-title`}>
      <div className="lg:col-span-4">
        <h2 id={`${id}-title`} className="display display-md lg:sticky lg:top-28">{title}</h2>
      </div>
      <div className="prose-legal grid gap-10 lg:col-span-8">
        {intro && <p>{intro}</p>}
        {clauses.map((c, i) => (
          <div key={c.title} className="grid gap-4">
            <h3 className="text-lg font-semibold text-bone">
              <span className="tnum mr-3 text-gold">{i + 1}.</span>
              {c.title}
            </h3>
            <ol className="grid gap-3 pl-8">
              {c.items.map((t, j) => (
                <li key={j} className="grid grid-cols-[2.5rem_1fr]">
                  <span className="tnum text-mute">{i + 1}.{j + 1}</span>
                  <span>{t}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
