"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { asset } from "@/lib/base";

// The club's theme, "Get Up", mastered for the site (about -16.5 LUFS, peaks under -1 dBTP, no tags). The same master
// twice: AAC first, which every current browser plays, then Opus for the few that can't. The hash in the names changes
// with the files, so the Worker can let browsers keep them for a year.
const SOURCES: [src: string, type: string][] = [
  [asset("/audio/get-up.ad307982.m4a"), 'audio/mp4; codecs="mp4a.40.2"'],
  [asset("/audio/get-up.ad307982.webm"), 'audio/webm; codecs="opus"'],
];
const TITLE = "Get Up";
const noop = () => () => {};
const yes = () => true;
const no = () => false;
const LENGTH = 99.4; // seconds, until the file reports its own
// The small player rests (steps out of sight) after this long untouched, unless the song is playing.
const REST_MS = 10_000;
// The song's loudness in 48 slices of about two seconds each (RMS of the master): the bell and the announcer, the
// chant, the drops. While the song waits, the bars breathe in this shape. Recompute it if the master changes.
const WAVE = [
  0.2, 0.48, 0.47, 0.38, 0.48, 0.25, 0.46, 0.24, 0.57, 0.64, 0.79, 0.82, 0.53, 0.52, 0.34, 0.71, 0.22, 0.47, 0.29, 0.66,
  0.73, 0.67, 0.86, 0.73, 0.84, 0.72, 0.86, 0.36, 0.59, 0.36, 0.7, 0.81, 0.78, 0.76, 0.62, 0.43, 0.3, 0.61, 0.36, 0.57,
  0.51, 0.73, 0.84, 0.86, 1, 0.57, 0.48, 0.33,
];
// The song's spectrum, measured through a 2048-point analyser smoothed 0.6 for every sixtieth of a second of music (the
// page smooths the same way, on the music's own clock, so the meter moves alike on any screen): at each frequency, the
// level in dB it stays under 10%, 50% and 97% of the time. Each bar maps its own range onto its height, so the kick and
// the air move alike while the loud parts of the song still stand taller. Measure it again if the master changes.
const CAL: [hz: number, low: number, mid: number, high: number][] = [
  [40, -92, -37.3, -23.5],
  [102, -86.4, -45.3, -32.9],
  [168, -78, -48.1, -35.6],
  [240, -70.5, -51.8, -38.5],
  [319, -70.4, -55.1, -41.1],
  [403, -72.7, -59.8, -44.6],
  [495, -68.8, -55.9, -41.7],
  [702, -74.5, -59, -40],
  [819, -79.8, -66.2, -47.2],
  [1082, -82.5, -67.8, -47.4],
  [1565, -89.3, -73, -51.8],
  [2179, -87.7, -73.8, -53.6],
  [2959, -90.4, -76.2, -58.2],
  [4337, -92.4, -77.8, -61.4],
  [6234, -102.8, -83.9, -64.9],
  [8845, -103.4, -82.8, -64.9],
  [12440, -108.9, -85.2, -67.2],
  [14717, -114.8, -89, -72.6],
];
// The bars run from the kick, beside the button, to the air at the far end, spaced as the ear hears pitch (mel).
const LOW_HZ = 40;
const HIGH_HZ = 14000;
const MID = 0.42; // where a band sits on its bar half the time

type State = "off" | "loading" | "on";
type Player = {
  toggle(): void;
  seek(t: number): void;
  /** Where the song is, a jump already asked for included. */
  now(): number;
  length(): number;
  /** Sound is coming out: playing, or easing out after a press. */
  flowing(): boolean;
  /**
   * The music's clock, in seconds; -1 when there is nothing to read. If the clock has moved past `after`, `out` is
   * filled with the analyser's latest dB per bin (unsmoothed). The clock moves in steps (about 20 ms), and the
   * analyser only has new music when it does.
   */
  spectrum(out: Float32Array<ArrayBuffer>, after: number): number;
  /** The width of one analyser bin, in Hz; 0 without an analyser. */
  binHz(): number;
  dispose(): void;
};

const clock = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

const mel = (f: number) => 2595 * Math.log10(1 + f / 700);
const unmel = (m: number) => 700 * (10 ** (m / 2595) - 1);
const CAL_MEL = CAL.map(([hz]) => mel(hz));

/** The measured levels at a pitch (in mels), between the measured points. */
function calAt(m: number): [low: number, mid: number, high: number] {
  let k = 0;
  while (k < CAL.length - 2 && CAL_MEL[k + 1] < m) k++;
  const u = Math.min(1, Math.max(0, (m - CAL_MEL[k]) / (CAL_MEL[k + 1] - CAL_MEL[k])));
  const a = CAL[k];
  const b = CAL[k + 1];
  return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u];
}

/** A level in dB as a bar's height, 0 to 1: its quiet floor at the foot, its usual level at MID, its peaks near the top. */
const lift = (v: number, low: number, mid: number, high: number) =>
  v <= low ? 0 : v <= mid ? (MID * (v - low)) / (mid - low) : Math.min(1, MID + ((1 - MID) * 0.96 * (v - mid)) / (high - mid));

/** The song's loudness at a point along it, 0 to 1. */
const waveAt = (u: number) => {
  const x = Math.min(1, Math.max(0, u)) * (WAVE.length - 1);
  const i = Math.floor(x);
  const j = Math.min(WAVE.length - 1, i + 1);
  return WAVE[i] + (WAVE[j] - WAVE[i]) * (x - i);
};

/** Moves an element's volume to `to` over `ms`, even to the ear. Only used where Web Audio is missing. */
function fader() {
  let cancel = () => {};
  return (el: HTMLAudioElement, to: number, ms: number) => {
    cancel();
    const from = el.volume;
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      const r = Math.sqrt(from) + (Math.sqrt(to) - Math.sqrt(from)) * k;
      el.volume = Math.min(1, Math.max(0, r * r));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    cancel = () => cancelAnimationFrame(raf);
  };
}

/**
 * The audio element is made on the first press, so nothing is downloaded until someone asks to listen. It plays through
 * Web Audio: a gain for the swells and fades (smooth everywhere, iOS included, where an element's own volume is fixed)
 * and an analyser that the equalizer reads.
 */
function createPlayer(report: (s: State) => void, changed: () => void): Player {
  let el: HTMLAudioElement | null = null;
  let ctx: AudioContext | null = null;
  let gain: GainNode | null = null;
  let analyser: AnalyserNode | null = null;
  let volume = false; // no Web Audio: the element's own volume fades instead, where the browser allows it
  let want = false; // what the listener asked for; the element's events can lag behind it
  let stopTimer = 0;
  let idleTimer = 0;
  const fadeVolume = fader();
  const events = new AbortController();

  const length = (a: HTMLAudioElement) => (Number.isFinite(a.duration) && a.duration > 0 ? a.duration : LENGTH);

  const fadeTo = (to: number, seconds: number) => {
    if (gain && ctx) {
      const g = gain.gain;
      const now = ctx.currentTime;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.setTargetAtTime(to, now, seconds / 4);
    } else if (el && volume) fadeVolume(el, to, seconds * 1000);
  };
  const setLevel = (v: number) => {
    if (gain && ctx) {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setValueAtTime(v, ctx.currentTime);
    } else if (el && volume) el.volume = v;
  };

  const position = () => {
    if (!el || !("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession;
    ms.playbackState = el.paused ? "paused" : "playing";
    try {
      ms.setPositionState({ duration: length(el), playbackRate: 1, position: Math.min(el.currentTime, length(el)) });
    } catch {
      // not offered by this browser
    }
  };

  const seekTo = (t: number) => {
    const a = el;
    if (!a) return;
    a.currentTime = Math.max(0, Math.min(length(a) - 0.25, t));
    changed();
  };

  const make = () => {
    const a = document.createElement("audio");
    a.preload = "auto";
    for (const [src, type] of SOURCES) {
      const s = document.createElement("source");
      s.src = src;
      s.type = type;
      a.append(s);
    }
    try {
      const c = new AudioContext({ latencyHint: "playback" });
      ctx = c;
      gain = c.createGain();
      analyser = c.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0; // the equalizer smooths on the music's clock instead, the same at any frame rate
      c.createMediaElementSource(a).connect(gain);
      gain.connect(analyser);
      analyser.connect(c.destination);
      // iOS: play with the silent switch on, as music apps do (Web Audio would otherwise follow the switch).
      const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
      if (session) session.type = "playback";
    } catch {
      void ctx?.close();
      ctx = null;
      gain = null;
      analyser = null;
      a.volume = 0.5;
      volume = a.volume === 0.5; // iOS keeps it at 1: there the song simply starts and stops
      a.volume = 1;
    }
    const on = (type: string, fn: () => void) => a.addEventListener(type, fn, { signal: events.signal });
    on("playing", () => {
      if (!want) return;
      report("on");
      position();
      changed();
    });
    on("waiting", () => {
      if (want) report("loading");
    });
    // Paused by anything (a press, headphones out, the lock screen, a call): the controls follow, and Web Audio rests.
    on("pause", () => {
      want = false;
      report("off");
      position();
      changed();
      clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        if (!want) void ctx?.suspend();
      }, 600);
    });
    on("ended", () => {
      a.currentTime = 0;
    });
    on("seeked", () => {
      position();
      changed();
    });
    on("loadedmetadata", changed);
    on("error", () => {
      want = false;
      report("off");
    });
    el = a;
    return a;
  };

  const session = () => {
    if (!("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession;
    ms.metadata = new MediaMetadata({
      title: TITLE,
      artist: "All Saints Boxing",
      artwork: [{ src: asset("/icons/icon-512.png"), sizes: "512x512", type: "image/png" }],
    });
    const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
      ["play", () => play()],
      ["pause", () => stop()],
      ["stop", () => stop()],
      ["seekto", (d) => d.seekTime != null && seekTo(d.seekTime)],
      ["seekbackward", (d) => el && seekTo(el.currentTime - (d.seekOffset ?? 10))],
      ["seekforward", (d) => el && seekTo(el.currentTime + (d.seekOffset ?? 10))],
    ];
    for (const [action, fn] of handlers) {
      try {
        ms.setActionHandler(action, fn);
      } catch {
        // an action this browser doesn't offer
      }
    }
  };

  function play() {
    const a = el ?? make();
    want = true;
    clearTimeout(stopTimer);
    clearTimeout(idleTimer);
    void ctx?.resume(); // inside the press, so the browser lets it start
    // Pressed again while it eases out: it swells straight back.
    if (!a.paused) {
      fadeTo(1, 0.5);
      report("on");
      changed();
      return;
    }
    if (a.ended) a.currentTime = 0;
    // From the top the bell opens the song nearly at full level; picked up mid-song, it swells in.
    const resume = a.currentTime > 0.4;
    setLevel(resume ? 0 : 0.35);
    report("loading");
    a.play().then(
      () => {
        if (want) fadeTo(1, resume ? 1 : 0.45);
      },
      () => {
        want = false;
        report("off");
      },
    );
    session();
  }

  function stop() {
    want = false;
    report("off");
    const a = el;
    if (!a || a.paused) return;
    if (!gain && !volume) {
      a.pause();
      return;
    }
    fadeTo(0, 0.7);
    clearTimeout(stopTimer);
    stopTimer = window.setTimeout(() => a.pause(), 720);
  }

  return {
    toggle: () => (want ? stop() : play()),
    seek: seekTo,
    now: () => (el ? el.currentTime : 0),
    length: () => (el ? length(el) : LENGTH),
    flowing: () => !!el && !el.paused,
    spectrum(out, after) {
      if (!analyser || !ctx || !el || el.paused) return -1;
      const at = ctx.currentTime;
      if (at > after) analyser.getFloatFrequencyData(out);
      return at;
    },
    binHz: () => (analyser && ctx ? ctx.sampleRate / analyser.fftSize : 0),
    // Leaving the page: a short fade, then everything lets go.
    dispose() {
      want = false;
      events.abort();
      clearTimeout(stopTimer);
      clearTimeout(idleTimer);
      if ("mediaSession" in navigator) {
        navigator.mediaSession.metadata = null;
        for (const action of ["play", "pause", "stop", "seekto", "seekbackward", "seekforward"] as MediaSessionAction[]) {
          try {
            navigator.mediaSession.setActionHandler(action, null);
          } catch {
            // never set on this browser
          }
        }
      }
      const a = el;
      const c = ctx;
      if (!a) return;
      const release = () => {
        a.pause();
        a.replaceChildren();
        a.load();
        void c?.close();
      };
      if (a.paused) return release();
      if (gain && c) {
        gain.gain.setTargetAtTime(0, c.currentTime, 0.1);
        window.setTimeout(release, 420);
      } else if (volume) {
        fadeVolume(a, 0, 400);
        window.setTimeout(release, 420);
      } else release();
    },
  };
}

type Eq = {
  /** Something changed: draw again, and keep drawing while anything moves. */
  kick(): void;
  /** The pointer's place along the bars, 0 to 1, or null. */
  hover(k: number | null): void;
  /** A drag along the bars, 0 to 1, or null when there is none. */
  drag(k: number | null): void;
  /** A pointer over the waiting player: the bars wake a little. */
  invite(on: boolean): void;
  dispose(): void;
};

type EqParts = {
  root: HTMLElement;
  track: HTMLElement;
  canvas: HTMLCanvasElement;
  disc: HTMLElement;
  glow: HTMLElement;
  player: () => Player | null;
  lit: () => boolean;
  float: () => HTMLElement | null;
  /** Told when the page covers the player, or the line scrolls off the top: the small player takes over then. */
  away: (gone: boolean) => void;
};

const IDLE_MS = 1000 / 30; // waiting, the bars step a pixel at a time, slowly: 30 frames a second show every step
// Waiting, the bars breathe for a while after anything happens (load, scroll, hover, invite) and then hold still:
// a canvas redrawing 30 times a second for ever keeps the masked, blended hero recompositing on every frame.
const IDLE_FOR = 8000;
const STILL_MS = 250; // reduced motion while the song plays: only the gold and the clock move

/**
 * The equalizer, drawn on a canvas in whole device pixels, so the bars stay sharp on any screen. Waiting, the bars
 * breathe in the song's shape. Playing, each bar is a band of the music, from the kick by the button to the air at the
 * far end, rising fast and falling slower as a meter does; gold up to where the song is, dimmer gold beyond. The
 * button beats with the kick. It draws only while the bars can be seen (the page slides up over the opening stage and
 * covers them): 30 times a second while it waits, every frame while the song plays. With reduced motion the bars hold
 * the song's shape and only the gold moves.
 */
function createEqualizer(o: EqParts): Eq | null {
  const g = o.canvas.getContext("2d");
  if (!g) return null;
  const rounded = typeof Path2D.prototype.roundRect === "function";
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const page = o.root.closest(".hero-stage")?.nextElementSibling ?? null;
  let still = motion.matches;
  let visible = true;
  let away = false;
  let raf = 0;
  let timer = 0;
  let idleUntil = 0;
  let where = 0;
  let last = 0;
  // Layout, in device pixels.
  let dpr = 1;
  let W = 0;
  let H = 0;
  let bw = 3;
  let n = 0;
  let xs = new Float32Array(0);
  let hz = new Float32Array(0);
  let cal: [number, number, number][] = [];
  let cur = new Float32Array(0);
  let live = new Float32Array(0);
  let mini = [0, 0, 0, 0]; // the bars the small player's four follow
  let gold: CanvasGradient | string = "#d9a952";
  // Listening: each bar blends two analyser bins, whose levels are smoothed on the music's clock.
  const bins = new Float32Array(1024);
  const mag = new Float32Array(1024);
  let bin = new Int16Array(0);
  let frac = new Float32Array(0);
  let need = new Uint16Array(0);
  let mappedHz = 0;
  let heardAt = 0;
  let heard = 0; // the kick's band, 0 to 1
  // Motion.
  let litK = 0;
  let flowK = 0;
  let inviteK = 0;
  let invite = false;
  let phase = 0;
  let drift = 0;
  let hoverK: number | null = null;
  let dragK: number | null = null;
  let bassFast = 0;
  let bassSlow = 0;
  // What the page already shows, so nothing is written twice.
  let beatShown = -1;
  let glowShown = -1;
  let shownT = -1;
  let shownD = -1;
  let floatEl: HTMLElement | null = null;
  let pShown = "";
  const lShown = ["", "", "", ""];

  // Waiting: the song's own shape, a slow swell running out from the button.
  const idle = (j: number) => {
    const w = waveAt(n > 1 ? j / (n - 1) : 0);
    const travel = 0.5 + 0.5 * Math.sin(phase - j * 0.22);
    const sway = 0.86 + 0.14 * Math.sin(drift + j * 0.071);
    return (0.07 + 0.4 * w * (0.4 + 0.6 * travel) * sway) * (1 + inviteK * 0.32);
  };

  const layout = () => {
    dpr = window.devicePixelRatio || 1;
    const r = o.track.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width * dpr));
    H = Math.max(1, Math.round(r.height * dpr));
    if (o.canvas.width !== W) o.canvas.width = W;
    if (o.canvas.height !== H) o.canvas.height = H;
    // The box in whole device pixels too (the bars' row can end on a fraction), so the bars are never resampled.
    o.canvas.style.width = `${W / dpr}px`;
    o.canvas.style.height = `${H / dpr}px`;
    const cs = getComputedStyle(o.track);
    bw = Math.max(1, Math.round((parseFloat(cs.getPropertyValue("--bar")) || 3) * dpr));
    const gap = Math.max(1, Math.round((parseFloat(cs.getPropertyValue("--gap")) || 2) * dpr));
    const count = Math.max(8, Math.floor((W + gap) / (bw + gap)));
    // The pixels left over go into the gaps, spread evenly, so the bars end exactly at the far edge.
    const spare = Math.max(0, W - (count * bw + (count - 1) * gap));
    xs = new Float32Array(count);
    for (let j = 0, x = 0; j < count; j++) {
      xs[j] = x;
      x += bw + gap + (count > 1 ? Math.floor(((j + 1) * spare) / (count - 1)) - Math.floor((j * spare) / (count - 1)) : 0);
    }
    const m0 = mel(LOW_HZ);
    const m1 = mel(HIGH_HZ);
    hz = new Float32Array(count);
    cal = [];
    for (let j = 0; j < count; j++) {
      const m = m0 + ((m1 - m0) * (j + 0.5)) / count;
      hz[j] = unmel(m);
      cal.push(calAt(m));
    }
    const nearest = (f: number) => {
      let best = 0;
      for (let j = 1; j < count; j++) if (Math.abs(hz[j] - f) < Math.abs(hz[best] - f)) best = j;
      return best;
    };
    mini = [nearest(70), nearest(320), nearest(1500), nearest(6000)];
    if (count !== n) {
      const prev = cur;
      n = count;
      cur = new Float32Array(n);
      live = new Float32Array(n);
      for (let j = 0; j < n; j++) cur[j] = prev.length ? prev[Math.floor((j * prev.length) / n)] : idle(j);
    }
    bin = new Int16Array(n);
    frac = new Float32Array(n);
    mappedHz = 0;
    // The headline's gold: light along the top, a shadow band low down, a little light back at the foot.
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#fbe6b0");
    grad.addColorStop(0.3, "#eec777");
    grad.addColorStop(0.55, "#d9a952");
    grad.addColorStop(0.8, "#b98637");
    grad.addColorStop(1, "#e6bf6c");
    gold = grad;
  };

  // Which two bins each bar reads, once the sample rate is known.
  const map = (binHz: number) => {
    mappedHz = binHz;
    const used = new Set<number>();
    for (let j = 0; j < n; j++) {
      const x = hz[j] / binHz;
      const i = Math.min(bins.length - 2, Math.floor(x));
      bin[j] = i;
      frac[j] = Math.min(1, x - i);
      used.add(i).add(i + 1);
    }
    need = Uint16Array.from([...used].sort((a, b) => a - b));
  };

  const db = (m: number) => (m > 1e-7 ? 20 * Math.log10(m) : -140);

  // New music: each bin is smoothed as the song was measured (0.6 for every sixtieth of a second of music, however
  // often the clock moves), then each bar lifts its level onto its height.
  const hear = (binHz: number, seconds: number) => {
    if (binHz !== mappedHz) map(binHz);
    const keep = 0.6 ** Math.min(60, seconds * 60);
    for (let k = 0; k < need.length; k++) {
      const i = need[k];
      mag[i] = keep * mag[i] + (1 - keep) * 10 ** (bins[i] / 20);
    }
    for (let j = 0; j < n; j++) {
      const a = db(mag[bin[j]]);
      const b = db(mag[bin[j] + 1]);
      const [lo, mid, hi] = cal[j];
      live[j] = lift(a + (b - a) * frac[j], lo, mid, hi);
    }
    heard = Math.max(live[0], live[Math.min(1, n - 1)]);
  };

  const draw = (pk: number) => {
    g.clearRect(0, 0, W, H);
    const cy = Math.round(H / 2);
    const top = Math.max(2, Math.floor(H / 2 - 2 * dpr));
    const low = Math.max(1, Math.round(dpr));
    const px = pk * W;
    const hx = hoverK == null ? -1 : hoverK * W;
    const played = new Path2D(); // behind the playhead
    const back = new Path2D(); // behind it, but past the pointer: where a press would go back to
    const ahead = new Path2D(); // between the playhead and the pointer
    const rest = new Path2D();
    for (let j = 0; j < n; j++) {
      const h = Math.round(low + Math.min(1, Math.max(0, cur[j])) * (top - low));
      const x = xs[j];
      const c = x + bw / 2;
      const path = c <= px ? (hx >= 0 && c > hx ? back : played) : c <= hx ? ahead : rest;
      if (rounded) path.roundRect(x, cy - h, bw, h * 2, Math.min(bw / 2, h));
      else path.rect(x, cy - h, bw, h * 2);
    }
    g.fillStyle = gold;
    g.globalAlpha = 1;
    g.fill(played);
    g.globalAlpha = 0.55;
    g.fill(back);
    // Not playing: bone (3:1 on the dark). Playing: the rest of the song in dimmer gold. Between, a crossfade.
    if (litK < 0.999) {
      const k = 1 - litK;
      g.globalAlpha = 1;
      g.fillStyle = `rgba(236, 232, 223, ${((0.4 + 0.2 * inviteK) * k).toFixed(3)})`;
      g.fill(rest);
      g.fillStyle = `rgba(236, 232, 223, ${(0.75 * k).toFixed(3)})`;
      g.fill(ahead);
    }
    if (litK > 0.001) {
      g.fillStyle = gold;
      g.globalAlpha = 0.55 * litK;
      g.fill(rest);
      g.globalAlpha = 0.9 * litK;
      g.fill(ahead);
    }
    g.globalAlpha = 1;
  };

  // The next frame after a pause: a timer, then the frame itself, so a resting page isn't asked for every frame.
  const wait = (ms: number) => {
    timer = window.setTimeout(() => {
      timer = 0;
      raf = requestAnimationFrame(frame);
    }, ms);
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    const p = o.player();
    const flowing = !!p && p.flowing();
    const lit = o.lit();
    const settle = (k: number, to: number, tau: number) => (still ? to : k + (to - k) * (1 - Math.exp(-dt / tau)));
    litK = settle(litK, lit ? 1 : 0, 0.25);
    flowK = settle(flowK, flowing ? 1 : 0, 0.3);
    inviteK = settle(inviteK, invite ? 1 : 0, 0.35);
    if (!still) {
      phase += dt * (1.9 + 1.1 * inviteK);
      drift += dt * 0.83;
    }

    // The music, band by band (with reduced motion the bars hold still, so there is nothing to listen for).
    if (flowing && p && !still) {
      const at = p.spectrum(bins, heardAt);
      if (at < 0) {
        // No analyser on this browser: the bars move on beats of their own.
        const t = now / 1000;
        for (let j = 0; j < n; j++) {
          live[j] = Math.max(0, 0.34 + 0.26 * Math.sin(t * 7.1 + j * 0.43) * Math.sin(t * 2.3 - j * 0.17) + 0.1 * Math.sin(t * 13 + j * 1.7));
        }
        heard = Math.max(0, Math.sin(t * 7.5));
      } else if (at > heardAt) {
        hear(p.binHz(), heardAt > 0 ? at - heardAt : 1);
        heardAt = at;
      }
    } else heard = 0;

    // Each bar rises fast and falls slower, as a meter does, with a touch of its neighbours so the line moves as one.
    const up = 1 - Math.exp(-dt / 0.035);
    const down = 1 - Math.exp(-dt / 0.16);
    for (let j = 0; j < n; j++) {
      const rest = idle(j);
      if (still) {
        cur[j] = rest;
        continue;
      }
      let target = rest;
      if (flowK > 0.001) {
        // the quiet bands keep a breath of the waiting shape, so no part of the line ever lies flat
        const l = Math.max(0.22 * live[Math.max(0, j - 1)] + 0.56 * live[j] + 0.22 * live[Math.min(n - 1, j + 1)], rest * 0.4);
        target = rest + (l - rest) * flowK;
      }
      cur[j] += (target - cur[j]) * (target > cur[j] ? up : down);
    }

    // The kick: the button beats and the light behind it swells when the bass jumps above its recent level.
    bassFast += (heard - bassFast) * (1 - Math.exp(-dt / (heard > bassFast ? 0.02 : 0.12)));
    bassSlow += (bassFast - bassSlow) * (1 - Math.exp(-dt / 0.45));
    if (still) bassFast = bassSlow = 0;
    const beat = flowing && !still ? Math.min(1, Math.max(0, (bassFast - bassSlow) * 3.2)) : 0;
    const shine = still ? 0 : flowK * (0.18 * bassFast + 0.55 * beat);

    const d = p ? p.length() : LENGTH;
    const t = p ? p.now() : 0;
    const pk = dragK ?? Math.min(1, t / d);
    if (visible) {
      if (Math.abs(beat - beatShown) > 0.004) {
        beatShown = beat;
        o.disc.style.transform = beat > 0.004 ? `scale(${(1 + beat * 0.055).toFixed(4)})` : "";
      }
      if (Math.abs(shine - glowShown) > 0.004) {
        glowShown = shine;
        o.glow.style.opacity = shine > 0.004 ? shine.toFixed(3) : "";
      }
      draw(pk);
    }

    // The time and the slider, once a second.
    const ts = Math.floor(t);
    const ds = Math.floor(d);
    if (ts !== shownT || ds !== shownD) {
      shownT = ts;
      shownD = ds;
      const s = clock(t);
      const here = o.root.querySelector<HTMLElement>("[data-now]");
      if (here) here.textContent = s;
      const seek = o.root.querySelector<HTMLInputElement>(".sound-seek");
      if (seek) {
        seek.max = String(ds);
        seek.value = String(ts);
        seek.setAttribute("aria-valuetext", `${s} of ${clock(d)}`);
      }
      const there = o.float()?.querySelector<HTMLElement>("[data-now]");
      if (there) there.textContent = s;
    }

    // The small player, while it shows: its rim fills with the song, its four bars follow four bands.
    const fl = o.float();
    if (fl && away) {
      if (fl !== floatEl) {
        floatEl = fl;
        pShown = "";
        lShown.fill("");
      }
      const ps = pk.toFixed(3);
      if (ps !== pShown) {
        pShown = ps;
        fl.style.setProperty("--p", ps);
      }
      for (let i = 0; i < 4; i++) {
        const v = flowing && !still ? live[mini[i]].toFixed(2) : "0";
        if (v !== lShown[i]) {
          lShown[i] = v;
          fl.style.setProperty(`--l${i}`, v);
        }
      }
    }

    const settling =
      Math.abs(litK - (lit ? 1 : 0)) > 0.002 ||
      Math.abs(flowK - (flowing ? 1 : 0)) > 0.002 ||
      Math.abs(inviteK - (invite ? 1 : 0)) > 0.002 ||
      bassFast > 0.01;
    if ((flowing && !still) || settling) raf = requestAnimationFrame(frame);
    else if (flowing) wait(STILL_MS);
    else if (visible && !still && performance.now() < idleUntil) wait(IDLE_MS);
  };

  const kick = () => {
    idleUntil = performance.now() + IDLE_FOR;
    if (raf) return;
    if (timer) {
      clearTimeout(timer);
      timer = 0;
    } else last = 0; // from rest, the first step is one frame long, not the whole pause
    raf = requestAnimationFrame(frame);
  };

  // Can the bars be seen? Not once the page's top edge has passed above them, nor off the screen. The small player
  // takes over once that edge passes the middle of the button (or, on short screens where the stage scrolls, once the
  // line leaves the top). Read at most once a frame while the page scrolls.
  const place = () => {
    where = 0;
    const r = o.track.getBoundingClientRect();
    const edge = page ? page.getBoundingClientRect().top : Infinity;
    const seen = r.bottom > 0 && r.top < window.innerHeight && edge > r.top;
    const gone = r.bottom < 0 || edge < (r.top + r.bottom) / 2;
    if (gone !== away) {
      away = gone;
      o.away(gone);
      kick();
    }
    if (seen !== visible) {
      visible = seen;
      kick();
    }
  };
  const onScroll = () => {
    if (!where) where = requestAnimationFrame(place);
  };

  layout();
  draw(0);
  place();
  const ro = new ResizeObserver(() => {
    layout();
    kick();
    onScroll();
  });
  ro.observe(o.track);
  const onMotion = () => {
    still = motion.matches;
    kick();
  };
  motion.addEventListener("change", onMotion);
  // Zooming changes the pixel ratio without resizing the bars' box.
  const onResize = () => {
    onScroll();
    if ((window.devicePixelRatio || 1) === dpr) return;
    layout();
    kick();
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  // The bars are drawn still above; they start moving once the page has loaded, not while it is still arriving.
  if (document.readyState === "complete") kick();
  else window.addEventListener("load", kick, { once: true });

  return {
    kick,
    hover(k) {
      hoverK = k;
      kick();
    },
    drag(k) {
      dragK = k;
      kick();
    },
    invite(on) {
      invite = on;
      kick();
    },
    dispose() {
      window.removeEventListener("load", kick);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(where);
      clearTimeout(timer);
      raf = timer = where = 0;
      ro.disconnect();
      motion.removeEventListener("change", onMotion);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    },
  };
}

function Glyphs({ bars = false }: { bars?: boolean }) {
  return (
    <span className="sound-glyphs" aria-hidden>
      <svg className="g-play" viewBox="0 0 16 16">
        <path d="M5 3.3v9.4c0 .55.6.88 1.06.58l7.2-4.7a.7.7 0 0 0 0-1.16l-7.2-4.7C5.6 2.42 5 2.75 5 3.3Z" />
      </svg>
      <svg className="g-pause" viewBox="0 0 16 16">
        <rect x="4.2" y="3" width="2.4" height="10" rx="0.9" />
        <rect x="9.4" y="3" width="2.4" height="10" rx="0.9" />
      </svg>
      {bars && (
        <span className="sound-mini">
          <i />
          <i />
          <i />
          <i />
        </span>
      )}
    </span>
  );
}

function Ring() {
  return (
    <svg className="sound-ring" viewBox="0 0 48 48" aria-hidden>
      <circle className="sound-ring-track" cx="24" cy="24" r="23.5" />
      <circle className="sound-ring-fill" cx="24" cy="24" r="23.5" pathLength={1} />
    </svg>
  );
}

/**
 * "Hear the sound": the club's theme, off until asked for. A play button and a live equalizer on one line, as wide as
 * the buttons above, with the title and the time underneath. Waiting, the bars breathe in the song's shape; playing,
 * they light up gold and move with the music; press or drag along them to move through the song. Once started, a
 * small round player follows at the foot of the screen whenever the page covers this one.
 */
export function ThemeSound({ className = "" }: { className?: string }) {
  const [state, setState] = useState<State>("off");
  const [started, setStarted] = useState(false);
  const [away, setAway] = useState(false);
  // The small player, left alone for ten seconds while the song isn't playing, steps away so the tab bar has the foot
  // of the screen to itself. Touching it, pointing at it or starting the song keeps it; scrolling back up to the
  // opening stage and away again brings it back.
  const [rest, setRest] = useState(false);
  const [hold, setHold] = useState(false);
  const [poke, setPoke] = useState(0);
  // True in the browser, false while prerendering, so the portal is made only where there is a body to put it in.
  const mounted = useSyncExternalStore(noop, yes, no);
  const player = useRef<Player | null>(null);
  const eq = useRef<Eq | null>(null);
  const lit = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const disc = useRef<HTMLSpanElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  // The engine and the equalizer, made once and before the first paint, so the bars are there when the line appears.
  useLayoutEffect(() => {
    const p = createPlayer(
      (s) => {
        lit.current = s !== "off";
        setState(s);
        if (s !== "off") setRest(false);
        eq.current?.kick();
      },
      () => eq.current?.kick(),
    );
    player.current = p;
    const r = root.current;
    const t = track.current;
    const c = canvas.current;
    const d = disc.current;
    const g = glow.current;
    eq.current =
      r && t && c && d && g
        ? createEqualizer({ root: r, track: t, canvas: c, disc: d, glow: g, player: () => player.current, lit: () => lit.current, float: () => float.current, away: (gone) => { setAway(gone); if (!gone) setRest(false); } })
        : null;
    return () => {
      eq.current?.dispose();
      eq.current = null;
      p.dispose();
      player.current = null;
    };
  }, []);

  useEffect(() => {
    if (!away || state !== "off" || rest || hold) return;
    const t = window.setTimeout(() => setRest(true), REST_MS);
    return () => clearTimeout(t);
  }, [away, state, rest, hold, poke]);
  const touch = () => setPoke((n) => n + 1);

  const press = () => {
    setStarted(true);
    eq.current?.invite(false);
    player.current?.toggle();
  };

  // Where a press would land, in the time under the bars.
  const scrub = (k: number | null) => {
    const r = root.current;
    if (!r) return;
    if (k == null) {
      delete r.dataset.scrub;
      return;
    }
    r.dataset.scrub = "";
    const at = r.querySelector<HTMLElement>(".sound-at");
    if (at) at.textContent = clock(k * (player.current?.length() ?? LENGTH));
  };

  // Moving through the song along the bars: the gold follows the finger or pointer, the song jumps on release.
  const at = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  };
  const onDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const k = at(e);
    eq.current?.hover(null);
    eq.current?.drag(k);
    scrub(k);
  };
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const k = at(e);
    if (dragging.current) {
      eq.current?.drag(k);
      scrub(k);
    } else if (e.pointerType === "mouse") {
      eq.current?.hover(k);
      scrub(k);
    }
  };
  const end = (e: React.PointerEvent<HTMLElement>, commit: boolean) => {
    if (!dragging.current) return;
    dragging.current = false;
    const k = at(e);
    if (commit) player.current?.seek(k * (player.current?.length() ?? LENGTH));
    eq.current?.drag(null);
    if (e.pointerType === "mouse") eq.current?.hover(k);
    else scrub(null);
  };
  const onLeave = () => {
    eq.current?.hover(null);
    if (!dragging.current) scrub(null);
  };
  // Keys move in steps that suit a song (the range's own steps are a hundredth of it); a screen reader's swipes
  // change the range itself, and the song follows.
  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const p = player.current;
    if (!p) return;
    const t = p.now();
    const d = p.length();
    const steps: Record<string, number> = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 15, PageDown: -15 };
    let to: number | null = null;
    if (e.key in steps) to = t + steps[e.key];
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = d - 1;
    if (to == null) return;
    e.preventDefault();
    p.seek(to);
  };

  const playing = state !== "off";
  const label = playing ? "Pause the sound" : started ? "Play the sound" : "Hear the sound";
  // Rendered once as a starting point; while the song plays, the equalizer writes the time and the slider's values
  // straight into the page, so React never has to redraw sixty times a second.
  const start = clock(0);
  const total = clock(LENGTH);

  return (
    <>
      <div
        ref={root}
        className={`sound ${className}`}
        data-state={state}
        data-started={started || undefined}
        onPointerEnter={(e) => {
          if (!started && e.pointerType === "mouse") eq.current?.invite(true);
        }}
        onPointerLeave={() => eq.current?.invite(false)}
      >
        <button type="button" className="sound-toggle" aria-label={label} onClick={press}>
          <span ref={disc} className="sound-disc">
            <span ref={glow} className="sound-glow" aria-hidden />
            <Ring />
            <span className="sound-spin" aria-hidden />
            <Glyphs />
          </span>
        </button>
        {/* The bars take the pointer, so a press anywhere on them jumps there; the range laid over them is the
            control for keys and screen readers. */}
        <div
          ref={track}
          className="sound-track"
          {...(started
            ? {
                onPointerDown: onDown,
                onPointerMove: onMove,
                onPointerUp: (e: React.PointerEvent<HTMLElement>) => end(e, true),
                onPointerCancel: (e: React.PointerEvent<HTMLElement>) => end(e, false),
                onPointerLeave: onLeave,
              }
            : {})}
        >
          <canvas ref={canvas} className="sound-eq" aria-hidden />
          {started && (
            <input
              type="range"
              className="sound-seek"
              min={0}
              max={Math.floor(LENGTH)}
              step="any"
              defaultValue={0}
              aria-label="Song position"
              aria-valuetext={`${start} of ${total}`}
              onKeyDown={onKey}
              onChange={(e) => player.current?.seek(Number(e.currentTarget.value))}
            />
          )}
        </div>
        <div className="sound-caption" aria-hidden={!started || undefined}>
          <span className="sound-title" key={started ? "song" : "ask"}>
            {started ? TITLE : "Hear the sound"}
          </span>
          <span className="sound-clock" aria-hidden>
            <span className="sound-time">
              {started ? (
                <>
                  <span data-now>{start}</span> / {total}
                </>
              ) : (
                total
              )}
            </span>
            <span className="sound-at" />
          </span>
        </div>
      </div>
      {/* The small player is there from the start, played or not, whenever the page covers the opening stage. */}
      {mounted &&
        createPortal(
          <div
            ref={float}
            className="sound-float"
            data-state={state}
            data-show={away && !rest}
            onPointerDown={touch}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
            onPointerLeave={() => { setHold(false); touch(); }}
            onFocus={() => setHold(true)}
            onBlur={() => { setHold(false); touch(); }}
          >
            <button type="button" className="sound-toggle" aria-label={label} onClick={press}>
              <span className="sound-disc">
                <Ring />
                <Glyphs bars />
              </span>
            </button>
            <span className="sound-float-meta" aria-hidden>
              <span className="sound-title">{started ? TITLE : "Hear the sound"}</span>
              <span className="sound-time">
                <span data-now>{start}</span> / {total}
              </span>
            </span>
          </div>,
          document.body,
        )}
    </>
  );
}
