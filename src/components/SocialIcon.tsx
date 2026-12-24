/** Outline marks for the academy's social accounts, drawn in currentColor at the same stroke as the site's other icons. */
export function SocialIcon({ label, className = "h-[1.1rem] w-[1.1rem]" }: { label: string; className?: string }) {
  const common = { viewBox: "0 0 24 24", className, fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (label === "Instagram")
    return (
      <svg {...common}>
        <rect x="3.5" y="3.5" width="17" height="17" rx="4.8" />
        <circle cx="12" cy="12" r="3.9" />
        <circle cx="17.1" cy="6.9" r="0.6" fill="currentColor" />
      </svg>
    );
  if (label === "TikTok")
    return (
      <svg {...common}>
        <path d="M14.5 3.5v11.25a4.25 4.25 0 1 1-4.25-4.25" />
        <path d="M14.5 3.5c.45 2.6 2.35 4.5 5 4.85" />
      </svg>
    );
  return <svg {...common}><circle cx="12" cy="12" r="4" /></svg>;
}
