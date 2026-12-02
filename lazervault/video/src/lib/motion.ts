import { Easing, interpolate } from "remotion";

export const FPS = 30;
/** seconds -> frames */
export const s = (sec: number) => Math.round(sec * FPS);

// House curves (high-end SaaS motion system)
export const ARRIVE = Easing.bezier(0.16, 1, 0.3, 1); // fast attack, long settle
export const GLIDE = Easing.bezier(0.83, 0, 0.17, 1); // camera, re-flows, word wheels
export const LEAVE = Easing.bezier(0.7, 0, 0.84, 0); // exits
export const SOFT = Easing.bezier(0.65, 0, 0.35, 1);

const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Progress 0..1 between two times in seconds */
export const prog = (frame: number, a: number, b: number, easing = ARRIVE) =>
  interpolate(frame, [s(a), Math.max(s(b), s(a) + 1)], [0, 1], { ...C, easing });

/** map a 0..1 value */
export const mix = (p: number, from: number, to: number) => from + (to - from) * p;

/** Lightweight spring 0..1 with small overshoot (≤8%) for small UI only */
export const pop = (frame: number, at: number, dur = 0.5) => {
  const t = Math.max(0, Math.min(1, (frame - s(at)) / (dur * FPS)));
  if (t <= 0) return 0;
  // damped oscillation
  return 1 - Math.exp(-7 * t) * Math.cos(9 * t) * (1 - t * 0.2);
};

/** Standard premium entrance: blur 18->0, opacity, y, scale */
export const enter = (frame: number, at: number, dur = 0.55, y = 18) => {
  const p = prog(frame, at, at + dur);
  return {
    opacity: Math.min(1, p / 0.45),
    filter: `blur(${Math.max(0, 18 * (1 - p / 0.6))}px)`,
    translate: `0px ${(1 - p) * y}px`,
    scale: String(0.95 + 0.05 * p),
  } as const;
};

/** Exit: reverse-ish, faster */
export const exit = (frame: number, at: number, dur = 0.35, y = -14) => {
  const p = prog(frame, at, at + dur, LEAVE);
  return { opacity: 1 - p, filter: `blur(${p * 14}px)`, translate: `0px ${p * y}px` } as const;
};

/** Living hold: slow drift between two times */
export const drift = (frame: number, a: number, b: number, amt = 0.04) =>
  1 + amt * interpolate(frame, [s(a), s(b)], [0, 1], C);

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** deterministic pseudo random */
export const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const BRAND = {
  purple: "#5B21D6",
  purple2: "#4A0FD0",
  accent: "#7C3AED",
  orange: "#FF7A00",
  deep: "#1A0B3D",
  ink: "#14102A",
  mute: "#6B6585",
  light: "#E6D9FF",
  bg: "#F8F6FF",
  green: "#10B981",
  red: "#EF4444",
  amber: "#FBBF24",
  grad: "linear-gradient(90deg,#5B21D6 0%,#8B3DF0 45%,#FF7A00 100%)",
};
