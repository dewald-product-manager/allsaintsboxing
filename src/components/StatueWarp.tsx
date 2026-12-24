"use client";

import { useEffect, useRef } from "react";

/** The lens: its radius and how far it pushes the picture outward, in CSS pixels. */
// A wide, very shallow lens: a faint swell rather than a pinch. The spring is slow, so it glides after the pointer.
const R = 190, PUSH = 4.5;

const VS = "#version 300 es\nin vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}";
// Each pixel samples the picture a little closer to the pointer, most at mid-radius, so the bronze swells outward in a
// soft round lens. Outside the picture's own box it draws nothing.
const FS =
  "#version 300 es\nprecision highp float;in vec2 v;out vec4 o;" +
  "uniform sampler2D uB;uniform vec2 uS;uniform vec4 uBR;uniform vec2 uM;uniform float uA,uR,uP;" +
  "void main(){vec2 p=v*uS;vec2 d=p-uM;float r=length(d)+1e-4;" +
  "float f=exp(-(r*r)/(uR*uR))*uA*min(1.,r/(uR*.45));" +
  "vec2 s=p-d/r*uP*f;vec2 bu=(s-uBR.xy)/uBR.zw;" +
  "vec2 in2=step(vec2(0.),bu)*step(bu,vec2(1.));o=texture(uB,clamp(bu,0.,1.),-.5)*in2.x*in2.y;}";

/**
 * The bronze boxer bends under the pointer like glass: a soft round lens that swells the picture outward, trails the
 * pointer on a gentle spring and relaxes when it leaves. On a touch screen a tap blooms the lens where the finger lands,
 * holds it a moment and lets it go.
 * The picture is redrawn on the GPU (one WebGL2 canvas over the <img>, sampling a mipmapped copy so it stays sharp),
 * readied only as the section comes near the screen on a desktop, or at the first tap on a phone. It draws only while
 * the lens is moving. Without WebGL2, or with reduced motion, the picture simply stays as it is.
 */
export function StatueWarp() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const host = cv?.parentElement;
    const img = host?.querySelector<HTMLImageElement>("picture img");
    if (!cv || !host || !img || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    let gl: WebGL2RenderingContext | null = null;
    let U: Record<string, WebGLUniformLocation | null> = {};
    let box = { w: 0, h: 0, bx: 0, by: 0, bw: 0, bh: 0 };
    let ready: Promise<void> | null = null, alive = true;
    let tx = 0, ty = 0, mx = 0, my = 0, amp = 0, target = 0, raf = 0, last = 0, hold = 0;

    const init = (src: TexImageSource) => {
      const c = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: false, antialias: false });
      if (!c) return;
      const sh = (t: number, src: string) => {
        const x = c.createShader(t)!;
        c.shaderSource(x, src);
        c.compileShader(x);
        return c.getShaderParameter(x, c.COMPILE_STATUS) ? x : null;
      };
      const v = sh(c.VERTEX_SHADER, VS), f = sh(c.FRAGMENT_SHADER, FS);
      if (!v || !f) return;
      const pr = c.createProgram()!;
      c.attachShader(pr, v);
      c.attachShader(pr, f);
      c.linkProgram(pr);
      if (!c.getProgramParameter(pr, c.LINK_STATUS)) return;
      c.useProgram(pr);
      c.bindBuffer(c.ARRAY_BUFFER, c.createBuffer());
      c.bufferData(c.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), c.STATIC_DRAW);
      const al = c.getAttribLocation(pr, "a");
      c.enableVertexAttribArray(al);
      c.vertexAttribPointer(al, 2, c.FLOAT, false, 0, 0);
      c.activeTexture(c.TEXTURE0);
      c.bindTexture(c.TEXTURE_2D, c.createTexture());
      c.texImage2D(c.TEXTURE_2D, 0, c.RGBA, c.RGBA, c.UNSIGNED_BYTE, src);
      c.generateMipmap(c.TEXTURE_2D);
      c.texParameteri(c.TEXTURE_2D, c.TEXTURE_MIN_FILTER, c.LINEAR_MIPMAP_LINEAR);
      c.texParameteri(c.TEXTURE_2D, c.TEXTURE_MAG_FILTER, c.LINEAR);
      c.texParameteri(c.TEXTURE_2D, c.TEXTURE_WRAP_S, c.CLAMP_TO_EDGE);
      c.texParameteri(c.TEXTURE_2D, c.TEXTURE_WRAP_T, c.CLAMP_TO_EDGE);
      const aniso = c.getExtension("EXT_texture_filter_anisotropic");
      if (aniso) c.texParameterf(c.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      U = Object.fromEntries(["uB", "uS", "uBR", "uM", "uA", "uR", "uP"].map((n) => [n, c.getUniformLocation(pr, n)]));
      c.uniform1i(U.uB, 0);
      gl = c;
      layout();
    };
    // The canvas covers the photo's box at the screen's own density, and maps the picture as object-fit: cover does.
    const layout = () => {
      if (!gl) return;
      const iw = host.clientWidth, ih = host.clientHeight;
      const q = Math.min(window.devicePixelRatio || 1, fine ? 2 : 3);
      cv.width = Math.round(iw * q);
      cv.height = Math.round(ih * q);
      const nw = img.naturalWidth, nh = img.naturalHeight, k = Math.max(iw / nw, ih / nh);
      const cw = nw * k, ch = nh * k;
      const op = getComputedStyle(img).objectPosition.split(" ");
      const pc = (x?: string) => (x && /%$/.test(x) ? parseFloat(x) / 100 : 0.5);
      box = { w: iw, h: ih, bx: (iw - cw) * pc(op[0]), by: (ih - ch) * pc(op[1]), bw: cw, bh: ch };
      draw();
    };
    const draw = () => {
      if (!gl) return;
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(U.uS, box.w, box.h);
      gl.uniform4f(U.uBR, box.bx, box.by, box.bw, box.bh);
      gl.uniform2f(U.uM, mx, my);
      gl.uniform1f(U.uA, amp);
      gl.uniform1f(U.uR, R);
      gl.uniform1f(U.uP, PUSH);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      cv.setAttribute("data-ready", "");
    };
    const start = () => {
      if (ready) return ready;
      const loaded = img.complete && img.naturalWidth
        ? img.decode().catch(() => {})
        : new Promise<void>((ok) => {
            img.addEventListener("load", () => ok(), { once: true });
            img.addEventListener("error", () => ok(), { once: true });
          });
      ready = loaded.then(async () => {
        if (!alive) return;
        // Decoded and scaled off the main thread to the size it is drawn at, so the texture upload is small and quick
        // instead of a long task in the middle of a scroll.
        const nw = img.naturalWidth, nh = img.naturalHeight;
        const want = nw ? Math.round(nw * Math.max(host.clientWidth / nw, host.clientHeight / nh) * Math.min(window.devicePixelRatio || 1, fine ? 2 : 3)) : 0;
        const bmp =
          typeof createImageBitmap === "function" && want && nw > want
            ? await createImageBitmap(img, { resizeWidth: want, resizeQuality: "high" }).catch(() => null)
            : null;
        if (!alive) return;
        try {
          init(bmp ?? img);
        } catch {
          gl = null;
        }
        bmp?.close();
      });
      return ready;
    };
    // The lens trails the pointer on a soft spring and its strength eases in and out, at the same pace whatever the
    // screen's refresh rate.
    const tick = (now: number) => {
      const n = last ? Math.min(now - last, 50) / 16.667 : 1;
      last = now;
      const follow = 1 - 0.94 ** n, ease = 1 - 0.96 ** n;
      mx += (tx - mx) * follow;
      my += (ty - my) * follow;
      amp += (target - amp) * ease;
      draw();
      const moving = Math.abs(tx - mx) > 0.3 || Math.abs(ty - my) > 0.3 || Math.abs(target - amp) > 0.002;
      if (moving && alive) raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        last = 0;
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const local = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      clearTimeout(hold);
      [tx, ty] = local(e);
      if (target === 0) [mx, my] = [tx, ty];
      target = 1;
      start().then(kick);
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      target = 0;
      kick();
    };
    // Touch: a tap blooms the lens where the finger lands, holds it a moment and lets it relax. A touch that turns into
    // a scroll does nothing.
    let down: { id: number; x: number; y: number } | null = null;
    const pdown = (e: PointerEvent) => {
      down = e.pointerType === "mouse" || !e.isPrimary ? null : { id: e.pointerId, x: e.clientX, y: e.clientY };
    };
    const pup = (e: PointerEvent) => {
      const d = down;
      down = null;
      if (!d || d.id !== e.pointerId || Math.abs(e.clientX - d.x) > 10 || Math.abs(e.clientY - d.y) > 10) return;
      const [x, y] = local(e);
      start().then(() => {
        tx = x;
        ty = y;
        if (amp < 0.05) [mx, my] = [tx, ty];
        target = 1;
        kick();
        clearTimeout(hold);
        hold = window.setTimeout(() => {
          target = 0;
          kick();
        }, 420);
      });
    };
    const cancel = () => (down = null);

    const ro = new ResizeObserver(layout);
    ro.observe(host);
    // On a desktop the canvas is readied as the section comes near, so the first hover bends at once.
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        // In a quiet moment, not in the frame the section scrolls into view.
        if ("requestIdleCallback" in window) requestIdleCallback(() => start(), { timeout: 1500 });
        else start();
      },
      { rootMargin: "300px 0px" },
    );
    if (fine) io.observe(host);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointerdown", pdown, { passive: true });
    host.addEventListener("pointerup", pup, { passive: true });
    host.addEventListener("pointercancel", cancel, { passive: true });
    // Should the GPU take the canvas back, the photo beneath shows again, and the lens is rebuilt when it returns.
    const lost = (e: Event) => {
      e.preventDefault();
      gl = null;
      cv.removeAttribute("data-ready");
    };
    const restored = () => init(img);
    cv.addEventListener("webglcontextlost", lost);
    cv.addEventListener("webglcontextrestored", restored);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(hold);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointerdown", pdown);
      host.removeEventListener("pointerup", pup);
      host.removeEventListener("pointercancel", cancel);
      cv.removeEventListener("webglcontextlost", lost);
      cv.removeEventListener("webglcontextrestored", restored);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="statue-warp" />;
}
