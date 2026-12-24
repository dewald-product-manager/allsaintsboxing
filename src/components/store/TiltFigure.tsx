"use client";

import { useRef } from "react";

/**
 * Gives the gear figure depth: under a mouse it turns a few degrees towards the pointer, and the points on it sit in
 * front of the photo (globals.css: .tilt), so they slide against him like objects in space. Touch and reduced motion
 * leave it still. One rAF-throttled write of two custom properties per frame; the browser does the rest.
 */
export function TiltFigure({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--ry", `${(((clientX - r.left) / r.width - 0.5) * 9).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${(-((clientY - r.top) / r.height - 0.5) * 6).toFixed(2)}deg`);
    });
  };
  const onLeave = () => {
    cancelAnimationFrame(frame.current);
    ref.current?.style.removeProperty("--rx");
    ref.current?.style.removeProperty("--ry");
  };

  return (
    <div ref={ref} className={`tilt ${className}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      {children}
    </div>
  );
}
