"use client";

import { useEffect, useRef, useState } from "react";

/** Draw-to-sign canvas. Emits a PNG data URL, or "" when cleared. */
export function SignaturePad({ onChange }: { onChange: (dataUrl: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [empty, setEmpty] = useState(true);

  // Sized to its box at the screen's pixel density. Refitted only when its width changes (rotation, a resized
  // window): the phone keyboard opening or the address bar folding away must never wipe a signature. A refit keeps
  // what was drawn by copying it across.
  useEffect(() => {
    const c = canvas.current!;
    let width = 0;
    const fit = () => {
      const r = c.getBoundingClientRect();
      if (!r.width || Math.round(r.width) === width) return;
      width = Math.round(r.width);
      let keep: HTMLCanvasElement | null = null;
      if (c.width && c.height) {
        keep = document.createElement("canvas");
        keep.width = c.width;
        keep.height = c.height;
        keep.getContext("2d")!.drawImage(c, 0, 0);
      }
      const dpr = window.devicePixelRatio || 1;
      c.width = r.width * dpr;
      c.height = r.height * dpr;
      const ctx = c.getContext("2d")!;
      ctx.scale(dpr, dpr);
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#ece8df";
      if (keep) ctx.drawImage(keep, 0, 0, r.width, r.height);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  const pos = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };

  return (
    <div className="grid gap-3">
      <canvas
        ref={canvas}
        className="h-40 w-full touch-none rounded-[0.6rem] border border-dashed border-bone/30 bg-coal"
        aria-label="Signature area. Draw your signature with a mouse, finger or stylus."
        role="img"
        onPointerDown={(e) => {
          drawing.current = true;
          canvas.current!.setPointerCapture(e.pointerId);
          const ctx = canvas.current!.getContext("2d")!;
          const [x, y] = pos(e);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 0.1, y + 0.1);
          ctx.stroke();
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const ctx = canvas.current!.getContext("2d")!;
          const [x, y] = pos(e);
          ctx.lineTo(x, y);
          ctx.stroke();
        }}
        onPointerUp={() => {
          if (!drawing.current) return;
          drawing.current = false;
          setEmpty(false);
          onChange(canvas.current!.toDataURL("image/png"));
        }}
      />
      <div className="flex items-center justify-between">
        <span className="small text-mute">{empty ? "Sign above" : "Signed"}</span>
        <button
          type="button"
          className="small text-mute underline underline-offset-4 hover:text-bone"
          onClick={() => {
            const c = canvas.current!;
            c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
            setEmpty(true);
            onChange("");
          }}
        >
          Clear
        </button>
      </div>
    </div>
  );
}
