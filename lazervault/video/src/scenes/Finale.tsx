import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Bloom, Chip, Flag, Icon, Notif, PlayBadge } from "../components/Bits";
import { Logo, Phone } from "../components/Phone";
import { Headline } from "../components/Type";
import { HEAD } from "../lib/fonts";
import { ARRIVE, BRAND, GLIDE, LEAVE, mix, pop, prog } from "../lib/motion";
import { Html, ORDER, countrySheet, dashboard, exchange, receipt, txScreen } from "../ui/ui";

/**
 * 41.75 – 67.5 s. Use-case vignettes (notifications launch out of the phone, then a wall of phones for
 * "international transactions", then everything files back into the phone) → recap (pain chips struck off,
 * "No drama." hard landing, three-row summary) → end card (logo spin, tagline, flanking phones, Play badge).
 */

const NOTIFS = [
  { at: 41.9, title: "Sent to Emeka", body: "Lagos · delivered in 2 secs", amount: "−₦12,500", color: BRAND.ink, flag: "ng" },
  { at: 43.75, title: "Payment received", body: "From Tunde B. · London", amount: "+£120.00", color: BRAND.green, flag: "gb" },
  { at: 45.7, title: "Sent to Mum", body: "Accra, Ghana · family support", amount: "−GH₵600", color: BRAND.ink, flag: "gh" },
];

const WALL = [
  () => exchange("150,000", "99.60", 180, false), () => dashboard({ cc: "gb" }), () => receipt(1),
  () => dashboard({ cc: "ke" }), () => txScreen(1), () => dashboard({ cc: "us" }),
  () => countrySheet(1, 1), () => dashboard({ cc: "za" }), () => dashboard({ cc: "gh" }),
];

export const Finale: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;

  // ---------------- S7 single phone ----------------
  const wallIn = prog(f, 47.05, 47.5, GLIDE);
  const wallOut = prog(f, 49.3, 49.75, GLIDE);
  const backIn = prog(f, 49.35, 49.95, ARRIVE);
  const drop = prog(f, 51.7, 52.2, LEAVE);
  const showSingle = t < 52.3;
  const phoneScale = t < 49.3 ? 0.82 + wallIn * 0.9 : mix(backIn, 1.35, 0.92);
  const phoneO = t < 49.3 ? 1 - wallIn : backIn;
  const phoneY = (t < 49.3 ? 1250 : 1170) + drop * 1100;
  const ry = t < 49.3 ? mix(prog(f, 41.75, 47, (x) => x), 10, -8) : mix(prog(f, 49.35, 51.7, (x) => x), -10, 6);

  // notification stack position for index i at time
  const stackPos = (i: number) => {
    const newer = NOTIFS.filter((n, j) => j > i && t >= n.at).length;
    return newer;
  };
  const fileIn = prog(f, 49.6, 50.25, GLIDE); // notifs file into the phone

  return (
    <AbsoluteFill>
      {/* ---------- wall of phones ---------- */}
      {t > 46.9 && t < 49.9 ? (
        <div style={{ position: "absolute", inset: 0, opacity: wallIn * (1 - wallOut), perspective: 2400 }}>
          <div style={{ position: "absolute", left: -260, top: 380 - prog(f, 47.05, 49.8, (x) => x) * 420, width: 1600, transform: `rotateX(22deg) rotateZ(-16deg) scale(${1.15 - wallIn * 0.15 + wallOut * 0.3})`, transformOrigin: "50% 30%" }}>
            {WALL.map((w, i) => {
              const col = i % 3;
              const row = Math.floor(i / 3);
              return (
                <div key={i} style={{ position: "absolute", left: col * 520 + (row % 2) * 120, top: row * 760 + (col % 2) * 180 }}>
                  <Phone x={230} y={500} w={400} perspective={4000} shadow={0.6}>
                    <Html html={w()} />
                  </Phone>
                </div>
              );
            })}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 520, background: "linear-gradient(180deg,#F5F1FF 55%,rgba(245,241,255,0))" }} />
        </div>
      ) : null}

      {showSingle && t >= 41.7 ? (
        <Phone x={540} y={phoneY + Math.sin(t * 1.3) * 10} w={560} rx={8} ry={ry} rz={0} scale={phoneScale} opacity={phoneO} blur={t < 49.3 ? wallIn * 10 : (1 - backIn) * 10}>
          <Html html={txScreen(t < 49.3 ? 1 : prog(f, 49.9, 50.6, (x) => x), t > 50.3 ? 0 : -1)} />
        </Phone>
      ) : null}

      {/* ---------- notifications launch from the phone ---------- */}
      {NOTIFS.map((n, i) => {
        if (t < n.at || t > 50.4) return null;
        const p = pop(f, n.at, 0.7);
        const a = prog(f, n.at, n.at + 0.6, ARRIVE);
        const depth = stackPos(i);
        const dp = prog(f, (NOTIFS[i + depth]?.at ?? n.at), (NOTIFS[i + depth]?.at ?? n.at) + 0.5, ARRIVE);
        const d = depth > 0 ? depth - 1 + dp : 0;
        const hide = wallIn * (1 - wallOut);
        const ty = mix(a, 1150, 470) + d * 46 + fileIn * 620;
        const sc = mix(a, 0.3, 1) * (1 - d * 0.06) * (1 - fileIn * 0.55);
        return (
          <div key={i} style={{ position: "absolute", left: 540 - 380 * sc, top: ty, transform: `scale(${sc})`, transformOrigin: "0 0", opacity: Math.min(1, p * 2) * (1 - d * 0.28) * (1 - hide) * (1 - fileIn), filter: `blur(${(1 - a) * 12 + fileIn * 10}px)`, zIndex: 10 - Math.round(d) }}>
            <Notif title={n.title} body={n.body} amount={n.amount} amountColor={n.color} flag={n.flag} style={{ position: "relative" }} />
          </div>
        );
      })}

      {/* ---------- S7 copy ---------- */}
      <Headline y={140} at={41.72} out={43.5} wordTimes={[42.2, 42.46, 42.65, 43.09, 43.34]}
        lines={[{ text: "Sending money", size: 80, weight: 700, color: BRAND.mute }, { text: "across the *street*", size: 108 }]} />
      <Headline y={140} at={43.68} out={45.45} wordTimes={[43.68, 44.07, 44.47, 44.57, 45.13]}
        lines={[{ text: "Receiving payments", size: 80, weight: 700, color: BRAND.mute }, { text: "from *abroad*", size: 120 }]} />
      <Headline y={140} at={45.64} out={46.95} wordTimes={[45.64, 46.1, 46.51]}
        lines={[{ text: "Supporting", size: 80, weight: 700, color: BRAND.mute }, { text: "*family* abroad", size: 120 }]} />
      <Headline y={140} at={47.16} out={49.3} wordTimes={[47.48, 47.7, 48.71]}
        lines={[{ text: "Handling", size: 80, weight: 700, color: BRAND.mute }, { text: "*international*", size: 116 }, { text: "transactions", size: 116 }]} />
      <Headline y={140} at={49.52} out={51.75} wordTimes={[49.52, 50.06, 50.31, 50.79, 51.21]}
        lines={[{ text: "Lazervault makes", size: 80, weight: 700, color: BRAND.mute }, { text: "moving money", size: 108 }, { text: "*easier.*", size: 140 }]} />

      <Recap f={f} t={t} />
      <Outro f={f} t={t} />
    </AbsoluteFill>
  );
};

const PAIN = [
  { icon: "hourglass", text: "Transfer pending", sub: "Expected in 48 hrs", tone: "amber" as const, x: 90, y: 640, r: -4 },
  { icon: "building-2", text: "Visit a branch", sub: "to verify your account", tone: "grey" as const, x: 330, y: 870, r: 3 },
  { icon: "file-warning", text: "Form 3 of 7", sub: "Upload a utility bill", tone: "amber" as const, x: 70, y: 1100, r: 2 },
  { icon: "wifi-off", text: "Network error", sub: "Please try again later", tone: "red" as const, x: 360, y: 1330, r: -3 },
];

const Recap: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  if (t < 51.9 || t > 60.6) return null;
  const collapse = prog(f, 59.75, 60.3, GLIDE);
  return (
    <AbsoluteFill>
      <Headline y={300} x={0} width={1080} align="center" at={52.07} out={54.0} wordTimes={[52.07, 52.38, 53.21]}
        lines={[{ text: "No unnecessary", size: 84, weight: 700, color: BRAND.mute }, { text: "*complications*", size: 120 }]} />
      {PAIN.map((c, i) => {
        const a = pop(f, 52.2 + i * 0.1, 0.6);
        const strike = prog(f, 52.95 + i * 0.13, 53.2 + i * 0.13, ARRIVE);
        const fall = prog(f, 53.25 + i * 0.13, 53.9 + i * 0.13, LEAVE);
        if (a <= 0 || fall >= 1) return null;
        return (
          <div key={i} style={{ position: "absolute", left: c.x, top: c.y + fall * fall * 700, rotate: `${c.r + fall * (i % 2 ? 24 : -24)}deg`, scale: String(a), opacity: 1 - fall, filter: `blur(${fall * 10}px) grayscale(${strike})` }}>
            <Chip icon={c.icon} text={c.text} sub={c.sub} tone={c.tone} scale={1.35} style={{ position: "relative" }} />
            <div style={{ position: "absolute", left: 20, top: "50%", height: 8, borderRadius: 6, width: `${strike * 92}%`, background: BRAND.purple, boxShadow: "0 4px 12px rgba(91,33,214,0.4)" }} />
          </div>
        );
      })}

      {/* No drama. — the one hard landing */}
      {(() => {
        const p = prog(f, 54.2, 54.42, (x) => x);
        const settle = pop(f, 54.2, 0.5);
        const o = prog(f, 55.25, 55.55, LEAVE);
        if (p <= 0 || o >= 1) return null;
        return (
          <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 230, letterSpacing: "-0.055em", color: BRAND.ink, lineHeight: 1,
            scale: String(1.35 - 0.35 * Math.min(1, settle)), opacity: Math.min(1, p * 3) * (1 - o), filter: `blur(${o * 16}px)`, translate: `0px ${-o * 40}px` }}>
            No <span style={{ background: BRAND.grad, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>drama.</span>
          </div>
        );
      })()}

      {/* Three-row summary */}
      <div style={{ position: "absolute", inset: 0, scale: String(1 - collapse * 0.5), opacity: 1 - collapse, filter: `blur(${collapse * 12}px)` }}>
        <Row f={f} at={55.5} y={520} tile={<CardTile />} lines={["One", "account"]} wt={[55.5, 56.09]} />
        <Row f={f} at={56.35} y={850} tile={<FlagsTile />} lines={["Six", "currencies"]} wt={[56.35, 56.67]} />
        <Row f={f} at={57.84} y={1180} tile={<TransferTile />} lines={["Local &", "international"]} sub="transfers" wt={[57.84, 58.44]} />
      </div>
    </AbsoluteFill>
  );
};

const Row: React.FC<{ f: number; at: number; y: number; tile: React.ReactNode; lines: string[]; sub?: string; wt: number[] }> = ({ f, at, y, tile, lines, sub, wt }) => {
  const p = pop(f, at - 0.1, 0.6);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 90, top: y, display: "flex", alignItems: "center", gap: 46 }}>
      <div style={{ width: 250, height: 250, borderRadius: 60, scale: String(p), boxShadow: "0 30px 60px rgba(50,20,120,0.18)", overflow: "hidden", flex: "none" }}>{tile}</div>
      <div style={{ fontFamily: HEAD }}>
        {lines.map((l, i) => {
          const q = prog(f, (wt[i] ?? at) - 0.15, (wt[i] ?? at) + 0.4, ARRIVE);
          return <div key={i} style={{ fontSize: i === 0 ? 76 : 104, fontWeight: i === 0 ? 700 : 800, color: i === 0 ? BRAND.mute : BRAND.ink, letterSpacing: "-0.04em", lineHeight: 1.02, opacity: Math.min(1, q * 2), filter: `blur(${(1 - q) * 14}px)`, translate: `0px ${(1 - q) * 24}px` }}>{l}</div>;
        })}
        {sub ? (() => { const q = prog(f, 59.25, 59.7, ARRIVE); return <div style={{ fontSize: 104, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.02, background: BRAND.grad, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", opacity: q, filter: `blur(${(1 - q) * 14}px)` }}>{sub}</div>; })() : null}
      </div>
    </div>
  );
};

const CardTile = () => (
  <div style={{ width: "100%", height: "100%", background: "linear-gradient(140deg,#6A2AE6,#4A0FD0)", display: "grid", placeItems: "center", position: "relative" }}>
    <div style={{ position: "absolute", width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,0.1)", right: -60, top: -70 }} />
    <Logo size={150} />
  </div>
);
const FlagsTile = () => (
  <div style={{ width: "100%", height: "100%", background: "#fff", position: "relative" }}>
    {ORDER.map((c, i) => (
      <Flag key={c} c={c} size={92} ring={4} style={{ position: "absolute", left: 22 + (i % 3) * 66, top: 34 + Math.floor(i / 3) * 92 + (i % 2) * 14 }} />
    ))}
  </div>
);
const TransferTile = () => (
  <div style={{ width: "100%", height: "100%", background: "linear-gradient(140deg,#FFF4EA,#FFE2C6)", position: "relative", display: "grid", placeItems: "center" }}>
    <Flag c="ng" size={96} ring={4} style={{ position: "absolute", left: 30, top: 40 }} />
    <Flag c="gb" size={96} ring={4} style={{ position: "absolute", right: 30, bottom: 40 }} />
    <div style={{ width: 96, height: 96, borderRadius: "50%", background: BRAND.orange, display: "grid", placeItems: "center", boxShadow: "0 12px 24px rgba(255,122,0,0.45)" }}>
      <Icon n="arrow-left-right" size={50} color="#fff" sw={2.6} />
    </div>
  </div>
);

const Outro: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  if (t < 60.0) return null;
  const l = prog(f, 60.2, 61.2, ARRIVE);
  const ph = prog(f, 61.1, 62.3, ARRIVE);
  const badge = pop(f, 63.85, 0.6);
  const drift = 1 + 0.03 * prog(f, 61, 67.5, (x) => x);
  const sweep = prog(f, 65.7, 66.5, (x) => x);
  return (
    <AbsoluteFill>
      {/* flanking phones rising from below */}
      <Phone x={250} y={mix(ph, 2500, 1720)} w={470} rz={-12} ry={20} rx={6} opacity={ph}>
        <Html html={dashboard({ cc: "ng" })} />
      </Phone>
      <Phone x={830} y={mix(ph, 2600, 1760)} w={470} rz={12} ry={-20} rx={6} opacity={ph}>
        <Html html={exchange("150,000", "99.60", 180, false)} />
      </Phone>
      <div style={{ position: "absolute", inset: 0, scale: String(drift) }}>
        <div style={{ position: "absolute", left: 540 - 520, top: 120, width: 1040, height: 1040, borderRadius: "50%", background: "radial-gradient(circle, rgba(124,58,237,0.28), rgba(255,122,0,0.08) 45%, transparent 70%)", opacity: l }} />
        <div style={{ position: "absolute", left: 540 - 170, top: 200, width: 340, height: 340, perspective: 1400, opacity: Math.min(1, l * 2) }}>
          <div style={{ transform: `rotateY(${(1 - l) * 200}deg) scale(${0.5 + 0.5 * l})`, filter: `blur(${(1 - l) * 12}px) drop-shadow(0 24px 40px rgba(76,15,214,0.35))` }}>
            <Logo size={340} />
          </div>
        </div>
        <div style={{ position: "absolute", top: 580, left: 0, right: 0, textAlign: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 140, letterSpacing: "-0.045em", color: BRAND.ink }}>
          {"Lazervault".split("").map((ch, i) => {
            const p = prog(f, 60.35 + i * 0.03, 60.85 + i * 0.03, ARRIVE);
            return <span key={i} style={{ display: "inline-block", opacity: Math.min(1, p * 2), filter: `blur(${(1 - p) * 14}px)`, translate: `0px ${(1 - p) * 40}px` }}>{ch}</span>;
          })}
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg, transparent ${sweep * 140 - 30}%, rgba(255,255,255,0.9) ${sweep * 140 - 15}%, transparent ${sweep * 140}%)`, mixBlendMode: "overlay", pointerEvents: "none" }} />
        </div>
        <Headline y={790} x={0} width={1080} align="center" at={61.29} wordTimes={[61.29, 61.81, 61.94, 62.35, 62.57, 63.17]}
          lines={[{ text: "Finance that knows and", size: 66, weight: 700, color: BRAND.mute }, { text: "*understands* *you.*", size: 96 }]} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center", scale: String(badge * 1.1), opacity: Math.min(1, badge * 2) }}>
          <PlayBadge scale={1.1} />
        </div>
      </div>
      <Bloom at={60.29} dur={0.9} />
    </AbsoluteFill>
  );
};
