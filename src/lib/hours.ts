import { site } from "@/data/site";

// The academy's day, from site.hours: a class every hour on the half hour, from opening until an hour before closing.

export const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
export const fmt = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

export const OPEN = toMin(site.hours.open);
export const CLOSE = toMin(site.hours.close);
/** Class start times, in minutes past midnight. */
export const SLOTS = Array.from({ length: Math.floor((CLOSE - OPEN) / 60) }, (_, i) => OPEN + i * 60);
export const LAST = SLOTS[SLOTS.length - 1];

export const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

/** Day of the week (0 = Monday) and minutes past midnight in Pretoria, whatever the visitor's own time zone. */
export function pretoria() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Johannesburg",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return { day: Math.max(0, WEEK.indexOf(get("weekday") as (typeof WEEK)[number])), min: Number(get("hour")) * 60 + Number(get("minute")) };
}

/** Whether the doors are open at this minute of the day, and what to tell a visitor about the next class. */
export function status(min: number): { open: boolean; text: string } {
  if (min < OPEN) return { open: false, text: `Closed now. First class at ${fmt(OPEN)}.` };
  if (min >= CLOSE) return { open: false, text: `Closed now. First class tomorrow at ${fmt(OPEN)}.` };
  const next = OPEN + Math.ceil((min - OPEN) / 60) * 60;
  if (next > LAST) return { open: true, text: `Open now. Last class under way, doors close at ${fmt(CLOSE)}.` };
  const wait = next - min;
  return { open: true, text: wait === 0 ? `Open now. A class starts at ${fmt(next)}.` : `Open now. Next class at ${fmt(next)}, in ${wait} min.` };
}
