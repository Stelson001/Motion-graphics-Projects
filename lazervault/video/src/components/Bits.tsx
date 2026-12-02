import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import ICONS from "../icons.json";
import { HEAD, UI } from "../lib/fonts";
import { ARRIVE, BRAND, prog, s } from "../lib/motion";

const I = ICONS as Record<string, string>;

export const Icon: React.FC<{ n: string; size?: number; color?: string; sw?: number; style?: React.CSSProperties }> = ({
  n,
  size = 24,
  color = "currentColor",
  sw = 2,
  style,
}) => (
  <span
    style={{ width: size, height: size, color, display: "inline-block", flex: "none", ...style }}
    dangerouslySetInnerHTML={{
      __html: (I[n] || "").replace('stroke-width="2"', `stroke-width="${sw}"`).replace("<svg", '<svg style="width:100%;height:100%;display:block"'),
    }}
  />
);

/** Real circular flag with white ring + soft shadow */
export const Flag: React.FC<{ c: string; size: number; style?: React.CSSProperties; ring?: number }> = ({ c, size, style, ring }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      overflow: "hidden",
      boxShadow: `0 0 0 ${ring ?? Math.max(3, size * 0.05)}px #fff, 0 ${size * 0.12}px ${size * 0.3}px rgba(40,20,100,0.22)`,
      flex: "none",
      ...style,
    }}
  >
    <img src={staticFile(`flags/${c}.svg`)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
  </div>
);

/** Glass notification-style chip (pain points, toasts) */
export const Chip: React.FC<{
  icon: string;
  text: string;
  sub?: string;
  tone?: "red" | "amber" | "grey" | "green" | "purple";
  style?: React.CSSProperties;
  scale?: number;
}> = ({ icon, text, sub, tone = "red", style, scale = 1 }) => {
  const col = { red: BRAND.red, amber: "#F59E0B", grey: "#6B7280", green: BRAND.green, purple: BRAND.purple }[tone];
  return (
    <div
      style={{
        position: "absolute",
        display: "flex",
        alignItems: "center",
        gap: 18 * scale,
        padding: `${16 * scale}px ${28 * scale}px ${16 * scale}px ${16 * scale}px`,
        borderRadius: 30 * scale,
        background: "rgba(255,255,255,0.92)",
        border: "1.5px solid rgba(255,255,255,1)",
        boxShadow: "0 24px 50px rgba(40,20,100,0.16), 0 4px 12px rgba(40,20,100,0.08)",
        fontFamily: HEAD,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <span
        style={{
          width: 58 * scale,
          height: 58 * scale,
          borderRadius: 18 * scale,
          background: `${col}1f`,
          display: "grid",
          placeItems: "center",
        }}
      >
        <Icon n={icon} size={30 * scale} color={col} sw={2.3} />
      </span>
      <span>
        <span style={{ display: "block", fontSize: 32 * scale, fontWeight: 700, color: BRAND.ink, letterSpacing: "-0.01em" }}>{text}</span>
        {sub ? <span style={{ display: "block", fontSize: 24 * scale, fontWeight: 500, color: BRAND.mute, marginTop: 2 }}>{sub}</span> : null}
      </span>
    </div>
  );
};

/** Android-style notification card used in vignettes */
export const Notif: React.FC<{ title: string; body: string; flag?: string; amount?: string; amountColor?: string; style?: React.CSSProperties }> = ({
  title,
  body,
  flag,
  amount,
  amountColor = BRAND.green,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      width: 760,
      display: "flex",
      alignItems: "center",
      gap: 22,
      padding: "24px 30px 24px 24px",
      borderRadius: 36,
      background: "rgba(255,255,255,0.95)",
      boxShadow: "0 30px 70px rgba(40,20,100,0.18), 0 6px 16px rgba(40,20,100,0.08)",
      fontFamily: UI,
      ...style,
    }}
  >
    <div style={{ position: "relative", width: 84, height: 84, flex: "none" }}>
      <div style={{ width: 84, height: 84, borderRadius: 24, background: "linear-gradient(140deg,#6a2ae6,#4a0fd0)", display: "grid", placeItems: "center" }}>
        <img src={staticFile("logo.png")} style={{ width: 58 }} />
      </div>
      {flag ? <Flag c={flag} size={40} ring={3} style={{ position: "absolute", right: -10, bottom: -8 }} /> : null}
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 24, color: BRAND.mute, fontWeight: 500 }}>Lazervault · now</div>
      <div style={{ fontSize: 33, fontWeight: 700, color: BRAND.ink, marginTop: 4 }}>{title}</div>
      <div style={{ fontSize: 26, color: BRAND.mute, marginTop: 2 }}>{body}</div>
    </div>
    {amount ? <div style={{ fontFamily: HEAD, fontSize: 38, fontWeight: 800, color: amountColor, whiteSpace: "nowrap" }}>{amount}</div> : null}
  </div>
);

/** Official-style Google Play badge, drawn */
export const PlayBadge: React.FC<{ scale?: number; style?: React.CSSProperties }> = ({ scale = 1, style }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 18 * scale,
      padding: `${16 * scale}px ${34 * scale}px ${16 * scale}px ${26 * scale}px`,
      borderRadius: 18 * scale,
      background: "#000",
      border: `${2 * scale}px solid #A6A6A6`,
      color: "#fff",
      fontFamily: UI,
      boxShadow: "0 20px 40px rgba(20,10,60,0.25)",
      ...style,
    }}
  >
    <svg width={50 * scale} height={56 * scale} viewBox="0 0 50 56">
      <defs>
        <linearGradient id="pg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#00C3FF" /><stop offset="1" stopColor="#1BE2FA" /></linearGradient>
        <linearGradient id="pg2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFCE00" /><stop offset="1" stopColor="#FFEA00" /></linearGradient>
        <linearGradient id="pg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#DE2453" /><stop offset="1" stopColor="#FE3944" /></linearGradient>
        <linearGradient id="pg4" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#11D574" /><stop offset="1" stopColor="#01F176" /></linearGradient>
      </defs>
      <path d="M2 2 L28 28 L2 54 C1 53 0.5 52 0.5 50 V6 C0.5 4 1 3 2 2Z" fill="url(#pg1)" />
      <path d="M28 28 L36 20 L46 25.5 C49 27.2 49 28.8 46 30.5 L36 36Z" fill="url(#pg2)" />
      <path d="M28 28 L36 36 L7 52.5 C5 53.6 3.3 53.7 2 54Z" fill="url(#pg3)" />
      <path d="M28 28 L2 2 C3.3 2.3 5 2.4 7 3.5 L36 20Z" fill="url(#pg4)" />
    </svg>
    <div style={{ lineHeight: 1 }}>
      <div style={{ fontSize: 18 * scale, letterSpacing: "0.04em", opacity: 0.9 }}>GET IT ON</div>
      <div style={{ fontSize: 40 * scale, fontWeight: 500, marginTop: 4 * scale, letterSpacing: "-0.01em" }}>Google Play</div>
    </div>
  </div>
);

/** Finger-tap indicator: ring pulse + press */
export const Tap: React.FC<{ x: number; y: number; at: number; size?: number }> = ({ x, y, at, size = 70 }) => {
  const f = useCurrentFrame();
  if (f < s(at - 0.35) || f > s(at + 0.6)) return null;
  const pre = prog(f, at - 0.35, at, ARRIVE);
  const ring = prog(f, at, at + 0.5, ARRIVE);
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.55)",
          border: "3px solid rgba(255,255,255,0.95)",
          boxShadow: "0 6px 18px rgba(30,10,80,0.35)",
          opacity: pre * (1 - ring),
          scale: String(f < s(at) ? 1.3 - 0.3 * pre : 0.85 + 0.15 * ring),
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          border: "3px solid rgba(255,255,255,0.9)",
          opacity: f >= s(at) ? 1 - ring : 0,
          scale: String(1 + ring * 1.4),
        }}
      />
    </div>
  );
};

/** Soft light bloom (signature turn transition) */
export const Bloom: React.FC<{ at: number; dur?: number; color?: string }> = ({ at, dur = 0.9, color = "255,255,255" }) => {
  const f = useCurrentFrame();
  const up = prog(f, at - dur * 0.35, at, ARRIVE);
  const down = prog(f, at, at + dur * 0.65, ARRIVE);
  const v = up * (1 - down);
  if (v <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `radial-gradient(60% 45% at 50% 45%, rgba(${color},1), rgba(${color},0.85) 40%, rgba(230,217,255,0.6) 75%)`,
        opacity: v,
        pointerEvents: "none",
      }}
    />
  );
};
