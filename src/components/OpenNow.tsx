"use client";

import { useEffect, useState } from "react";
import { pretoria, status } from "@/lib/hours";

/** Whether the academy is open right now, in one line with a live dot. Renders an empty line until mounted. */
export function OpenNow() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(pretoria().min);
    tick();
    const t = window.setInterval(tick, 30_000);
    return () => window.clearInterval(t);
  }, []);

  if (now === null) return <p className="small min-h-6" aria-hidden />;
  const s = status(now);
  return (
    <p className="small flex min-h-6 items-center gap-2.5 font-semibold">
      <span className="relative grid h-2.5 w-2.5 place-items-center" aria-hidden>
        {s.open && <span className="live-ping absolute inset-0 rounded-full bg-gold" />}
        <span className={`h-2.5 w-2.5 rounded-full ${s.open ? "bg-gold" : "bg-mute"}`} />
      </span>
      <span className={s.open ? "text-bone" : "text-mute"}>{s.text}</span>
    </p>
  );
}
