// A light tap of feedback on Android, the way a native control answers a press: a choice changing, something going
// into the cart. Only Android's browsers have a vibration motor API; on an iPhone nothing happens, so haptics are only
// ever an extra on top of what the screen shows. Called from inside a tap, which the browser requires.

const patterns = { select: 6, confirm: [8, 60, 12] } as const;

export function haptic(kind: keyof typeof patterns = "select") {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(patterns[kind] as number | number[]);
  } catch {}
}
