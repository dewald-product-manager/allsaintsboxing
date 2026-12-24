/** The open star from the logo, used on the side rail and as a small accent. */
export function Star({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
      <polygon
        points="12,1.6 14.6,8.6 22.4,8.6 16.1,13.3 18.5,20.9 12,16.4 5.5,20.9 7.9,13.3 1.6,8.6 9.4,8.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
