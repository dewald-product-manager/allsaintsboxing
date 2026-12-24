import Link from "next/link";

/** The one way sections open: heading, a short intro directly beneath, and an optional link on the right. */
export function SectionHead({
  id,
  title,
  intro,
  action,
  size = "lg",
}: {
  id: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  action?: { href: string; label: string };
  size?: "lg" | "xl";
}) {
  return (
    <div className="mb-14 flex flex-wrap items-end justify-between gap-x-16 gap-y-8 lg:mb-20">
      <div className="grid max-w-4xl gap-6">
        <h2 id={id} className={`display ${size === "xl" ? "display-xl" : "display-lg"}`} data-reveal suppressHydrationWarning>
          {title}
        </h2>
        {intro && (
          <p className="max-w-xl text-lg text-bone/75" data-reveal suppressHydrationWarning style={{ "--d": "120ms" } as React.CSSProperties}>
            {intro}
          </p>
        )}
      </div>
      {action && (
        <Link href={action.href} className="link shrink-0 text-bone" data-reveal suppressHydrationWarning>
          {action.label}
        </Link>
      )}
    </div>
  );
}
