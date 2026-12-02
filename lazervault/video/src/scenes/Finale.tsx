import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Bloom, Chip, Icon, Notif, PlayBadge } from "../components/Bits";
import { Logo, Logo3D, Phone } from "../components/Phone";
import { Headline } from "../components/Type";
import { HEAD } from "../lib/fonts";
import { ARRIVE, BRAND, GLIDE, LEAVE, mix, pop, prog } from "../lib/motion";
import { Html, countrySheet, dashboard, exchange, receipt, txScreen } from "../ui/ui";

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

      {/* ---------- S7 emphasis ---------- */}
      <Headline y={150} at={42.65} out={43.5} wordTimes={[42.65, 43.09, 43.34]}
        lines={[{ text: "Across the", size: 72, weight: 700, color: BRAND.mute }, { text: "*street*", size: 140 }]} />
      <Headline y={150} at={44.47} out={45.45} wordTimes={[44.47, 44.57]}
        lines={[{ text: "From", size: 72, weight: 700, color: BRAND.mute }, { text: "*abroad*", size: 140 }]} />
      <Headline y={150} at={45.64} out={46.95} wordTimes={[45.64, 46.1]}
        lines={[{ text: "Supporting", size: 72, weight: 700, color: BRAND.mute }, { text: "*family*", size: 140 }]} />
      <Headline y={150} at={47.7} out={49.3} wordTimes={[47.7, 48.71]}
        lines={[{ text: "*International*", size: 116 }, { text: "transactions", size: 80, weight: 700, color: BRAND.mute }]} />
      <Headline y={150} at={50.31} out={51.75} wordTimes={[50.31, 50.79, 51.21]}
        lines={[{ text: "Moving money,", size: 76, weight: 700, color: BRAND.mute }, { text: "*easier.*", size: 150 }]} />

      <Recap f={f} t={t} />
      <Outro f={f} t={t} />
    </AbsoluteFill>
  );
};

const PAIN = [
  { icon: "hourglass", text: "Transfer pending", sub: "Expected in 48 hrs", tone: "amber" as const },
  { icon: "building-2", text: "Visit a branch", sub: "to verify your account", tone: "grey" as const },
  { icon: "file-warning", text: "Form 3 of 7", sub: "Upload a utility bill", tone: "amber" as const },
  { icon: "wifi-off", text: "Network error", sub: "Please try again later", tone: "red" as const },
];

const Rings: React.FC<{ o: number }> = ({ o }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: o }}>
    {[260, 420, 580, 740, 900].map((r) => (
      <circle key={r} cx={540} cy={930} r={r} fill="none" stroke="rgba(62,47,140,0.10)" strokeWidth={2} />
    ))}
  </svg>
);

const Recap: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  if (t < 51.9 || t > 60.6) return null;
  const collapse = prog(f, 59.75, 60.3, GLIDE);
  const rings = prog(f, 55.2, 55.9, ARRIVE) * (1 - collapse);
  return (
    <AbsoluteFill>
      <Headline y={300} x={0} width={1080} align="center" at={52.38} out={54.0} wordTimes={[52.38, 53.21]}
        lines={[{ text: "No unnecessary", size: 72, weight: 700, color: BRAND.mute }, { text: "*complications*", size: 120 }]} />
      {/* ordered column of struck-off pain points */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", flexDirection: "column", alignItems: "center", gap: 38 }}>
        {PAIN.map((c, i) => {
          const a = prog(f, 52.2 + i * 0.1, 52.75 + i * 0.1, ARRIVE);
          const strike = prog(f, 52.95 + i * 0.13, 53.25 + i * 0.13, ARRIVE);
          const fall = prog(f, 53.35 + i * 0.12, 53.95 + i * 0.12, LEAVE);
          return (
            <div key={i} style={{ position: "relative", width: 700, height: 118, opacity: Math.min(1, a * 2) * (1 - fall),
              translate: `0px ${(1 - a) * 40 + fall * fall * 260}px`, filter: `blur(${(1 - a) * 12 + fall * 10}px) grayscale(${strike})`, scale: String(1 - fall * 0.1) }}>
              <Chip icon={c.icon} text={c.text} sub={c.sub} tone={c.tone} scale={1.35} style={{ position: "absolute", left: 0, top: 0, width: 700 }} />
              <div style={{ position: "absolute", left: 110, top: 57, height: 8, borderRadius: 6, width: `${strike * 540}px`, background: BRAND.purple, boxShadow: "0 4px 12px rgba(91,33,214,0.4)" }} />
            </div>
          );
        })}
      </div>

      {/* No drama. — the one hard landing */}
      {(() => {
        const p = prog(f, 54.2, 54.42, (x) => x);
        const settle = pop(f, 54.2, 0.5);
        const o = prog(f, 55.2, 55.5, LEAVE);
        if (p <= 0 || o >= 1) return null;
        return (
          <div style={{ position: "absolute", left: 0, right: 0, top: 830, textAlign: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 210, letterSpacing: "-0.055em", color: BRAND.ink, lineHeight: 1,
            scale: String(1.35 - 0.35 * Math.min(1, settle)), opacity: Math.min(1, p * 3) * (1 - o), filter: `blur(${o * 16}px)`, translate: `0px ${-o * 40}px` }}>
            No <span style={{ background: BRAND.grad, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>drama.</span>
          </div>
        );
      })()}

      {/* Three-row summary (icon tile + bold line) */}
      <Rings o={rings} />
      <div style={{ position: "absolute", inset: 0, scale: String(1 - collapse * 0.5), opacity: 1 - collapse, filter: `blur(${collapse * 12}px)` }}>
        <Row f={f} at={55.5} y={640} tile={<LogoTile />} text={["One account."]} />
        <Row f={f} at={56.35} y={880} tile={<SixTile />} text={["Six currencies."]} />
        <Row f={f} at={57.84} y={1120} tile={<SwapTile />} text={["Local &", "international."]} />
      </div>
    </AbsoluteFill>
  );
};

const Row: React.FC<{ f: number; at: number; y: number; tile: React.ReactNode; text: string[] }> = ({ f, at, y, tile, text }) => {
  const p = pop(f, at - 0.1, 0.6);
  const q = prog(f, at - 0.05, at + 0.5, ARRIVE);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 130, top: y, height: 190, display: "flex", alignItems: "center", gap: 48 }}>
      <div style={{ width: 190, height: 190, borderRadius: 48, scale: String(p), boxShadow: "0 24px 50px rgba(62,47,140,0.18), 0 4px 10px rgba(62,47,140,0.08)", overflow: "hidden", flex: "none" }}>{tile}</div>
      <div style={{ fontFamily: HEAD, fontSize: 92, fontWeight: 800, color: BRAND.ink, letterSpacing: "-0.04em", lineHeight: 1.02, opacity: Math.min(1, q * 2), filter: `blur(${(1 - q) * 14}px)`, translate: `${(1 - q) * -30}px 0px` }}>
        {text.map((l, i) => <div key={i}>{l}</div>)}
      </div>
    </div>
  );
};

const LogoTile = () => (
  <div style={{ width: "100%", height: "100%", background: "#fff", display: "grid", placeItems: "center" }}>
    <Logo size={130} />
  </div>
);
const SixTile = () => (
  <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg,#5B21D6 0%,#8B3DF0 50%,#FF7A00 100%)", display: "grid", placeItems: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 130, color: "#fff", letterSpacing: "-0.04em" }}>6</div>
);
const SwapTile = () => (
  <div style={{ width: "100%", height: "100%", background: "#fff", display: "grid", placeItems: "center" }}>
    <Icon n="arrow-left-right" size={100} color={BRAND.purple} sw={2.6} />
  </div>
);

const Outro: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  if (t < 60.0) return null;
  const l = prog(f, 60.2, 61.3, ARRIVE);
  const ph = prog(f, 61.1, 62.3, ARRIVE);
  const badge = pop(f, 63.85, 0.6);
  const drift = 1 + 0.03 * prog(f, 61, 67.5, (x) => x);
  const sweep = prog(f, 65.7, 66.5, (x) => x);
  return (
    <AbsoluteFill>
      {/* flanking phones rising from below */}
      <Phone x={230} y={mix(ph, 2600, 2000)} w={470} rz={-12} ry={20} rx={6} opacity={ph}>
        <Html html={dashboard({ cc: "ng" })} />
      </Phone>
      <Phone x={850} y={mix(ph, 2700, 2040)} w={470} rz={12} ry={-20} rx={6} opacity={ph}>
        <Html html={exchange("150,000", "99.60", 180, false)} />
      </Phone>
      <div style={{ position: "absolute", inset: 0, scale: String(drift) }}>
        <div style={{ position: "absolute", left: 540 - 560, top: 580 - 560 + 60, width: 1120, height: 1120, borderRadius: "50%", background: "radial-gradient(circle, rgba(124,58,237,0.30), rgba(255,122,0,0.08) 45%, transparent 70%)", opacity: l }} />
        <div style={{ position: "absolute", left: 540 - 190, top: 400, opacity: Math.min(1, l * 2), scale: String(0.5 + 0.5 * l), filter: `blur(${(1 - l) * 12}px)` }}>
          <Logo3D size={380} ry={(1 - l) * 320 + Math.sin(t * 1.0) * 20} rx={Math.sin(t * 0.7) * 6} />
        </div>
        <div style={{ position: "absolute", top: 820, left: 0, right: 0, textAlign: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 136, letterSpacing: "-0.045em", color: BRAND.ink }}>
          {"Lazervault".split("").map((ch, i) => {
            const p = prog(f, 60.35 + i * 0.03, 60.85 + i * 0.03, ARRIVE);
            return <span key={i} style={{ display: "inline-block", opacity: Math.min(1, p * 2), filter: `blur(${(1 - p) * 14}px)`, translate: `0px ${(1 - p) * 40}px` }}>{ch}</span>;
          })}
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg, transparent ${sweep * 140 - 30}%, rgba(255,255,255,0.9) ${sweep * 140 - 15}%, transparent ${sweep * 140}%)`, mixBlendMode: "overlay", pointerEvents: "none" }} />
        </div>
        <Headline y={1010} x={0} width={1080} align="center" at={61.29} wordTimes={[61.29, 61.81, 61.94, 62.35, 62.57, 63.17]}
          lines={[{ text: "Finance that knows and", size: 62, weight: 700, color: BRAND.mute }, { text: "*understands* *you.*", size: 92 }]} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1250, display: "flex", justifyContent: "center", scale: String(badge), opacity: Math.min(1, badge * 2) }}>
          <PlayBadge scale={1.05} />
        </div>
      </div>
      <Bloom at={60.29} dur={0.9} />
    </AbsoluteFill>
  );
};
