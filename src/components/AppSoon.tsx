import type { ReactNode } from "react";
import {
  McBell,
  McBook,
  McBookFill,
  McCalendarFill,
  McCalendarMonth,
  McCheck,
  McChevronRight,
  McClockFill,
  McClose,
  McFlame,
  McFlameFill,
  McHome,
  McHomeFill,
  McPinFill,
  McRunFill,
  McStopwatchFill,
  McUser,
  McUserFill,
} from "./AppIcons";
import { plans, site } from "@/data/site";
import { Img } from "./Img";
import { SectionHead } from "./SectionHead";
import { Star } from "./Star";

const pad = (n: number) => String(n).padStart(2, "0");
/** Class times for the preview: one class an hour from an hour after opening, as the timetable runs. */
function slot(i: number) {
  const [h, m] = site.hours.open.split(":").map(Number);
  return `${pad(h + 1 + i)}:${pad(m)}`;
}
const plusHour = (t: string) => `${pad(Number(t.slice(0, 2)) + 1)}${t.slice(2)}`;

/** The app's icon: the logo's star, solid charcoal on the logo's gold. */
/** The app's icon, drawn as the brand's own: a hollow, bevelled gold star on charcoal under a warm spotlight. Each of
 *  the ten bevel faces is shaded for a light from the top left, so it reads as metal at any size without a bitmap. */
const STAR = "50.0,14.0 59.0,41.6 88.0,41.6 64.5,58.7 73.5,86.4 50.0,69.3 26.5,86.4 35.5,58.7 12.0,41.6 41.0,41.6";
const HOLLOW = "50.0,36.4 54.0,48.6 66.7,48.6 56.4,56.1 60.3,68.2 50.0,60.7 39.7,68.2 43.6,56.1 33.3,48.6 46.0,48.6";
const RING = `M${STAR}Z M${HOLLOW}Z`;
function AppIcon({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <span className={`app-icon app-icon-${size}`}>
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
        <path d={RING} transform="translate(0 3)" fillRule="evenodd" fill="rgb(0 0 0 / 0.55)" />
        <polygon points="50.0,14.0 59.0,41.6 54.0,48.6 50.0,36.4" fill="rgb(182 141 78)" />
        <polygon points="59.0,41.6 88.0,41.6 66.7,48.6 54.0,48.6" fill="rgb(244 226 174)" />
        <polygon points="88.0,41.6 64.5,58.7 56.4,56.1 66.7,48.6" fill="rgb(150 98 30)" />
        <polygon points="64.5,58.7 73.5,86.4 60.3,68.2 56.4,56.1" fill="rgb(182 141 78)" />
        <polygon points="73.5,86.4 50.0,69.3 50.0,60.7 60.3,68.2" fill="rgb(177 135 72)" />
        <polygon points="50.0,69.3 26.5,86.4 39.7,68.2 50.0,60.7" fill="rgb(150 98 30)" />
        <polygon points="26.5,86.4 35.5,58.7 43.6,56.1 39.7,68.2" fill="rgb(241 221 169)" />
        <polygon points="35.5,58.7 12.0,41.6 33.3,48.6 43.6,56.1" fill="rgb(177 135 72)" />
        <polygon points="12.0,41.6 41.0,41.6 46.0,48.6 33.3,48.6" fill="rgb(244 226 174)" />
        <polygon points="41.0,41.6 50.0,14.0 50.0,36.4 46.0,48.6" fill="rgb(241 221 169)" />
        <polygon points={STAR} fill="none" stroke="rgb(255 238 196 / 0.45)" strokeWidth="0.8" strokeLinejoin="round" />
        <polygon points={HOLLOW} fill="none" stroke="rgb(70 44 12 / 0.7)" strokeWidth="0.8" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/** One icon treatment across the app: a gold glyph on a gold-tinted rounded tile. */
function Tile({ children, size = "md" }: { children: ReactNode; size?: "sm" | "md" }) {
  return <span className={`app-tile app-tile-${size}`}>{children}</span>;
}

/** iOS status bar glyphs, drawn as the system draws them (filled, not outlined). */
function StatusBar() {
  return (
    <div className="app-status">
      <span className="tnum">05:52</span>
      <span className="flex items-center gap-[0.28rem]">
        <svg viewBox="0 0 18 12" className="h-[0.62rem] w-auto" fill="currentColor">
          <rect x="0" y="8" width="3" height="4" rx="0.8" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="0.8" />
          <rect x="10" y="3" width="3" height="9" rx="0.8" />
          <rect x="15" y="0" width="3" height="12" rx="0.8" />
        </svg>
        <svg viewBox="0 0 16 12" className="h-[0.62rem] w-auto" fill="currentColor">
          <path d="M8 2.4c2.3 0 4.4.9 6 2.4l1.3-1.4A10.6 10.6 0 0 0 8 .5 10.6 10.6 0 0 0 .7 3.4L2 4.8a8.6 8.6 0 0 1 6-2.4Z" />
          <path d="M8 6.1c1.3 0 2.5.5 3.4 1.3l1.3-1.4A6.8 6.8 0 0 0 8 4.2 6.8 6.8 0 0 0 3.3 6l1.3 1.4C5.5 6.6 6.7 6.1 8 6.1Z" />
          <path d="M8 11.1 9.9 9.4a2.8 2.8 0 0 0-3.8 0L8 11.1Z" />
        </svg>
        <svg viewBox="0 0 27 12" className="h-[0.66rem] w-auto">
          <rect x="0.5" y="0.5" width="23" height="11" rx="3.2" fill="none" stroke="currentColor" strokeOpacity="0.4" />
          <rect x="2" y="2" width="16" height="8" rx="1.9" fill="currentColor" />
          <path d="M25 4v4a2 2 0 0 0 0-4Z" fill="currentColor" fillOpacity="0.45" />
        </svg>
      </span>
    </div>
  );
}

/** A light tag floating beside the phone, as on a product sheet. */
function Pin({ label, value, at }: { label: string; value: string; at: string }) {
  return (
    <span className={`app-pin ${at}`}>
      <span className="app-pin-dot" />
      <span className="grid leading-tight">
        <span className="text-[0.68rem] text-ink/60">{label}</span>
        <span className="tnum text-[0.82rem] font-semibold text-ink">{value}</span>
      </span>
    </span>
  );
}

function Piece({ at, children }: { at: string; children: ReactNode }) {
  return <div className={`app-piece ${at}`}>{children}</div>;
}

const WEEK = [
  { d: "Mon", n: 11, mark: "done" },
  { d: "Tue", n: 12, mark: "booked" },
  { d: "Wed", n: 13 },
  { d: "Thu", n: 14, on: true },
  { d: "Fri", n: 15 },
  { d: "Sat", n: 16 },
  { d: "Sun", n: 17 },
] as const;

// Each tab has its outline and its filled form; the selected tab shows the filled one, as iOS tab bars do.
const TABS = [
  { label: "Today", Icon: McHome, Sel: McHomeFill },
  { label: "Book", Icon: McBook, Sel: McBookFill, on: true },
  { label: "Streak", Icon: McFlame, Sel: McFlameFill },
  { label: "You", Icon: McUser, Sel: McUserFill },
];

/**
 * Home page notice that the members' app is on its way. The phone sits in the middle on the screen members will use most,
 * booking a class, with the app's other moments floating around it as they'd appear on an iPhone: the Lock Screen Live
 * Activity before a class, a Home Screen widget for the week, a notification, and the sheet that confirms a booking.
 * They tell one story (Tuesday is booked, Thursday is being booked) and every fact comes from the site's data. Nothing moves.
 */
export function AppSoon() {
  const plan = plans.find((p) => p.id === "intermediate") ?? plans[0];
  const times = [0, 1, 2, 3, 4, 5].map(slot);
  const mine = times[1];
  const [ch, cm] = site.hours.close.split(":").map(Number);
  const last = `${pad(ch - 1)}:${pad(cm)}`;
  const done = 2;
  // Keep each distance on one line ("10 km", never "10" then "km").
  const km = site.runs.distances.map((d) => d.replace(" ", "\u00a0")).join(" or ");
  const ring = 2 * Math.PI * 40;
  const seg = ring / plan.perWeek;

  return (
    <section className="app-sheet cv-auto relative isolate overflow-hidden border-y border-line bg-black [contain-intrinsic-size:auto_1400px]" aria-labelledby="app-title">
      <div className="shell pb-20 pt-24 lg:pb-28 lg:pt-36">
        <SectionHead
          id="app-title"
          size="xl"
          title={<>App <span className="gold-text">coming soon</span></>}
          intro="Book your class slot and see the day’s timetable from your phone, on iPhone and Android. Members hear first when it’s ready."
        />

        <div className="app-stage" aria-hidden>
          {/* The phone: booking Thursday's class. */}
          <div className="app-phone">
            <div className="app-screen">
              <span className="app-island" />
              <StatusBar />

              <div className="app-body">
                <div className="flex items-center justify-between px-[1.05rem]">
                  <p className="text-[1.6rem] font-bold leading-none tracking-[-0.025em] text-bone">Book</p>
                  <span className="flex gap-[0.4rem]">
                    <span className="app-round"><McCalendarMonth /></span>
                    <span className="app-round app-round-dot"><McBell /></span>
                  </span>
                </div>

                {/* Week strip: the chosen day in gold; a tick under a day trained, a dot under a day booked. */}
                <div className="app-week">
                  {WEEK.map((w) => (
                    <span key={w.n} className="app-day" data-on={"on" in w || undefined}>
                      <span className="app-day-d">{w.d}</span>
                      <span className="app-day-n tnum">{w.n}</span>
                      <span className="app-day-mark" data-mark={"mark" in w ? w.mark : undefined}>
                        {"mark" in w && w.mark === "done" && <McCheck />}
                      </span>
                    </span>
                  ))}
                </div>

                {/* The class, photo first. */}
                <div className="app-hero">
                  <Img name="classes-red-jab" alt="" sizes="300px" position="62% 30%" />
                  <span className="app-hero-shade" />
                  <span className="app-chip tnum absolute left-[0.6rem] top-[0.6rem]">{mine} to {plusHour(mine)}</span>
                  <span className="absolute inset-x-[0.85rem] bottom-[0.75rem] grid gap-[0.25rem]">
                    <span className="app-hero-title">Boxing class</span>
                    <span className="flex items-center gap-[0.25rem] text-[0.64rem] font-medium text-bone/85">
                      <McPinFill className="h-[0.7rem] w-[0.7rem] text-gold-hi" />
                      {site.locality}, {site.city}
                    </span>
                  </span>
                </div>

                <div className="flex items-baseline justify-between px-[1.05rem] pb-[0.5rem] pt-[0.95rem]">
                  <span className="text-[0.8rem] font-semibold text-bone">Pick a time</span>
                  <span className="tnum text-[0.64rem] text-bone/50">Every hour until {last}</span>
                </div>
                <div className="app-times">
                  {times.map((t) => (
                    <span key={t} className="app-time" data-on={t === mine || undefined}>
                      <span className="tnum">{t}</span>
                      {t === mine && <McCheck />}
                    </span>
                  ))}
                </div>

                <div className="app-row">
                  <Tile><McRunFill /></Tile>
                  <span className="grid min-w-0 flex-1 leading-tight">
                    <span className="text-[0.74rem] font-semibold text-bone">Roadwork tonight</span>
                    <span className="tnum text-[0.64rem] text-bone/55">
                      {site.runs.time}, {km}
                    </span>
                  </span>
                  <McChevronRight className="h-[0.75rem] w-[0.75rem] text-bone/35" />
                </div>

                <div className="mt-auto px-[0.85rem]">
                  <span className="app-cta app-cta-sm tnum">Book Thursday {mine}</span>
                </div>

                {/* Tab bar: a floating capsule, the current tab lifted on a lighter pill. */}
                <nav className="app-tabs">
                  {TABS.map(({ label, Icon, Sel, on }) => (
                    <span key={label} data-on={on || undefined}>
                      {on ? <Sel /> : <Icon />}
                      {label}
                    </span>
                  ))}
                </nav>
                <span className="app-home" />
              </div>
              <span className="app-glare" />
            </div>
          </div>

          {/* Lock Screen Live Activity before Tuesday's class. */}
          <Piece at="app-at-live">
            <div className="app-live">
              <div className="flex items-center gap-2">
                <AppIcon size="sm" />
                <span className="flex-1 text-[0.74rem] font-semibold text-bone/70">All Saints Boxing</span>
                <span className="flex items-center gap-1 text-[0.74rem] font-semibold text-gold-hi">
                  <McStopwatchFill className="h-[0.85rem] w-[0.85rem]" />
                  Starts in 38 min
                </span>
              </div>
              <div className="mt-2.5 flex items-end justify-between gap-4">
                <span className="app-num app-num-xl tnum">{mine}</span>
                <span className="grid pb-1 text-right leading-tight">
                  <span className="text-[0.92rem] font-semibold text-bone">Boxing class</span>
                  <span className="text-[0.76rem] text-bone/60">Tuesday, {site.locality}</span>
                </span>
              </div>
              <div className="app-track">
                <span className="app-track-fill" />
              </div>
            </div>
          </Piece>

          {/* Home Screen widget: the week on your plan, as a ring. */}
          <Piece at="app-at-week">
            <div className="app-widget">
              <div className="flex items-center justify-between">
                <span className="text-[0.76rem] font-semibold text-bone">This week</span>
                <AppIcon size="sm" />
              </div>
              <div className="relative mx-auto mt-2 grid h-[6.4rem] w-[6.4rem] place-items-center">
                <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
                  {Array.from({ length: plan.perWeek }, (_, i) => (
                    <circle
                      key={i}
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      strokeWidth="11"
                      strokeLinecap="round"
                      className={i < done ? "stroke-gold-hi" : "stroke-bone/12"}
                      strokeDasharray={`${seg - 14} ${ring}`}
                      strokeDashoffset={-(seg * i + 7)}
                    />
                  ))}
                </svg>
                <span className="grid justify-items-center leading-none">
                  <span className="app-num tnum">
                    {done}
                    <span className="text-bone/40">/{plan.perWeek}</span>
                  </span>
                  <span className="mt-1 text-[0.62rem] text-bone/55">classes</span>
                </span>
              </div>
              <p className="mt-2 text-center text-[0.7rem] text-bone/60">
                Next: <span className="font-semibold text-bone">Thursday</span>
              </p>
            </div>
          </Piece>

          {/* A notification for the evening run. */}
          <Piece at="app-at-note">
            <div className="app-note">
              <AppIcon />
              <span className="grid min-w-0 flex-1 leading-snug">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-[0.84rem] font-semibold text-bone">Roadwork tonight</span>
                  <span className="text-[0.7rem] text-bone/50">now</span>
                </span>
                <span className="tnum text-[0.8rem] text-bone/75 [text-wrap:balance]">
                  We run at {site.runs.time}. Choose {km}.
                </span>
              </span>
            </div>
          </Piece>

          {/* The sheet that confirms a booking. */}
          <Piece at="app-at-sheet">
            <div className="app-confirm">
              <span className="app-grabber" />
              <div className="flex items-start justify-between">
                <span className="app-tick"><McCheck /></span>
                <span className="app-round app-round-lg"><McClose /></span>
              </div>
              <p className="mt-3.5 text-[1.3rem] font-bold leading-tight tracking-[-0.02em] text-bone">You’re booked</p>
              <p className="mt-1 text-[0.82rem] text-bone/60">Boxing class, {site.locality}</p>
              <ul className="app-facts">
                <li><Tile size="sm"><McCalendarFill /></Tile><span>Thursday 14 January</span></li>
                <li><Tile size="sm"><McClockFill /></Tile><span className="tnum">{mine} to {plusHour(mine)}</span></li>
                <li><Tile size="sm"><McPinFill /></Tile><span>{site.locality}, {site.city}</span></li>
              </ul>
              <span className="app-cta mt-5">Done</span>
              <span className="app-cta app-cta-quiet mt-2">
                <McBook className="h-[1.05rem] w-[1.05rem]" />
                Add to calendar
              </span>
            </div>
          </Piece>

          <Pin label="Your slot" value={`Thursday ${mine}`} at="app-at-p1" />
          <Pin label="Open every day" value={`${site.hours.open} to ${site.hours.close}`} at="app-at-p2" />
          <Pin label="Where" value={`${site.locality}, ${site.city}`} at="app-at-p3" />
          <Star className="app-marker app-at-m1" />
          <Star className="app-marker app-at-m2" />
        </div>

        <p className="small relative z-10 mt-14 text-center text-bone/70">A preview of the app. Screens may change before launch.</p>
      </div>
    </section>
  );
}
