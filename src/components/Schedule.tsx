"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { site } from "@/data/site";
import { CLOSE, fmt, LAST, OPEN, pretoria, SLOTS, status } from "@/lib/hours";

const DAYS = [
  { id: "Mon", name: "Monday" },
  { id: "Tue", name: "Tuesday" },
  { id: "Wed", name: "Wednesday" },
  { id: "Thu", name: "Thursday" },
  { id: "Fri", name: "Friday" },
  { id: "Sat", name: "Saturday" },
  { id: "Sun", name: "Sunday" },
] as const;

// Sparring runs alongside the classes: Fridays all day, Saturday mornings (site.sparring).
const SPARRING: Partial<Record<(typeof DAYS)[number]["id"], string>> = { Fri: "All day", Sat: "Mornings" };

/**
 * When you can train, the way an app shows it: the rule in one line (a class every hour, every day), the live state,
 * and a day picker that opens on today. A day shows its class times (today's finished ones dimmed, the next one in
 * gold), the evening run, and sparring where there is any. Everything comes from site.hours, site.runs and the
 * sparring days, so it never disagrees with the rest of the site.
 */
export function Schedule() {
  const [now, setNow] = useState<{ day: number; min: number } | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const tick = () => setNow(pretoria());
    tick();
    const t = window.setInterval(tick, 30_000);
    return () => window.clearInterval(t);
  }, []);

  const today = now?.day ?? null;
  const tomorrow = today === null ? null : (today + 1) % 7;
  // Once the doors close, the next class is tomorrow's first, so the picker opens on tomorrow.
  const closed = now !== null && now.min >= CLOSE;
  const day = picked ?? (closed ? tomorrow : today) ?? 0;
  const d = DAYS[day];
  const isToday = today === day;
  const isTomorrow = tomorrow === day;
  const s = now && status(now.min);
  const next = !now ? null : isToday ? SLOTS.find((t) => t > now.min) ?? null : closed && isTomorrow ? SLOTS[0] : null;
  const spar = SPARRING[d.id];

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const to = e.key === "Home" ? 0 : e.key === "End" ? 6 : (i + step + 7) % 7;
    setPicked(to);
    tabs.current[to]?.focus();
  };

  return (
    <section id="schedule" className="shell py-20 lg:py-32" aria-labelledby="day-title">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-16">
        <div className="grid content-start gap-6 lg:col-span-5">
          <h2 id="day-title" className="display display-xl tnum" aria-label={`Open ${site.hours.open} to ${site.hours.close}, every day`} data-reveal suppressHydrationWarning>
            {site.hours.open}
            <span className="text-mute">–</span>
            <span className="lg:block">{site.hours.close}</span>
          </h2>
          <p className="lede max-w-md" data-reveal suppressHydrationWarning>
            Classes start every hour, from {fmt(OPEN)} to {fmt(LAST)} daily.
          </p>
          <p className="max-w-md text-bone/75" data-reveal suppressHydrationWarning>
            Choose a day to check class times, runs and sparring. All times are local to Pretoria. Members book each class in advance.
          </p>
          <Link href="/boxing-classes-pretoria/" className="link justify-self-start text-bone" data-reveal suppressHydrationWarning>
            How classes work
          </Link>
        </div>

        <div className="sched lg:col-span-7" data-reveal suppressHydrationWarning>
          <p className="flex min-h-6 items-center gap-2.5 text-[0.92rem] font-semibold">
            <span className="relative grid h-2.5 w-2.5 place-items-center" aria-hidden>
              {s?.open && <span className="live-ping absolute inset-0 rounded-full bg-gold" />}
              <span className={`h-2.5 w-2.5 rounded-full ${s?.open ? "bg-gold" : "bg-mute"}`} />
            </span>
            <span className={s?.open ? "text-bone" : "text-mute"}>{s?.text ?? `Open daily from ${site.hours.open} to ${site.hours.close}.`}</span>
          </p>

          <div className="grid gap-2">
            <div className="sched-days" style={{ "--day": day } as React.CSSProperties} role="tablist" aria-label="Day of the week">
              {DAYS.map((x, i) => (
                <button
                  key={x.id}
                  ref={(el) => { tabs.current[i] = el; }}
                  type="button"
                  role="tab"
                  id={`sched-tab-${x.id}`}
                  aria-selected={i === day}
                  aria-controls="sched-panel"
                  tabIndex={i === day ? 0 : -1}
                  data-today={today === i}
                  onClick={() => setPicked(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className="sched-day"
                >
                  <span>{x.id}</span>
                  <span className="sched-mark" aria-hidden>{SPARRING[x.id] ? <i className="bg-blood" /> : today === i ? <i className="bg-gold" /> : null}</span>
                  {today === i && <span className="sr-only">, today</span>}
                  {SPARRING[x.id] && <span className="sr-only">, sparring</span>}
                </button>
              ))}
            </div>
            <p className="sched-legend" aria-hidden>
              <i className="bg-blood" />
              Sparring
            </p>
          </div>

          <div id="sched-panel" role="tabpanel" aria-labelledby={`sched-tab-${d.id}`} className="sched-panel grid gap-6" tabIndex={0} key={d.id}>
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="display display-sm">{d.name}</h3>
              {(isToday || isTomorrow) && (
                <span className="rounded-full bg-gold/15 px-3 py-1 text-[0.8rem] font-semibold text-gold-hi">{isToday ? "Today" : "Tomorrow"}</span>
              )}
            </div>

            <div className="grid gap-3">
              <div className="flex items-baseline justify-between gap-4">
                <p className="font-semibold">Classes</p>
                <p className="small text-mute">{isToday && next !== null ? `Next at ${fmt(next)}` : isToday && now && now.min >= LAST ? "Next class tomorrow" : "Start times"}</p>
              </div>
              <ol className="sched-times" aria-label={`Class start times on ${d.name}`}>
                {SLOTS.map((t) => {
                  const state = isToday && now && t + 60 <= now.min ? "past" : isToday && now && t <= now.min ? "live" : t === next ? "next" : "";
                  return (
                    <li key={t} className="sched-time tnum" data-state={state || undefined}>
                      {fmt(t)}
                      {state === "live" && <span className="sr-only"> (on now)</span>}
                      {state === "next" && <span className="sr-only"> (next class)</span>}
                      {state === "past" && <span className="sr-only"> (finished)</span>}
                    </li>
                  );
                })}
              </ol>
            </div>

            <ul className="list-group">
              <li>
                <Link href="/boxing-classes-pretoria/#runs" className="list-row">
                  <span className="tnum w-14 shrink-0 font-semibold text-gold-hi">{site.runs.time}</span>
                  <span className="grid min-w-0 flex-1">
                    <span>Evening run</span>
                    <span className="small font-normal text-mute">{site.runs.distances.join(" and ")}. Roadwork is part of boxing.</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-mute" aria-hidden />
                </Link>
              </li>
              {spar && (
                <li>
                  <Link href="/sparring/" className="list-row">
                    <span className="w-14 shrink-0 font-semibold text-[#ff6b5e]">{spar}</span>
                    <span className="grid min-w-0 flex-1">
                      <span>Sparring</span>
                      <span className="small font-normal text-mute">Supervised, once your coach approves you. Full protective gear.</span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-mute" aria-hidden />
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
