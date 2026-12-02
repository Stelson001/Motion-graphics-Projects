import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Flag, Icon, PlayBadge, Tap } from "../components/Bits";
import { Phone } from "../components/Phone";
import { Headline } from "../components/Type";
import { HEAD } from "../lib/fonts";
import { ARRIVE, BRAND, GLIDE, LEAVE, pop, prog, s } from "../lib/motion";
import {
  CUR, Html, ORDER, balanceCard, countrySheet, currencyRow, dashboard, exchange, money, pinSheet, receipt, recipient, splash, suggestions, verifiedCard,
} from "../ui/ui";

/**
 * 19.4 – 41.8 s. One continuous Galaxy phone:
 * side-profile entrance + Play badge → launch → balance counts up → currency sheet, rows lift out of the glass
 * → currency roll-call (balance card pops out and flips per currency, real flags, flag-tinted light)
 * → send money (typing, suggestions pop out, verified card, receipt) → 360° whip → exchange → PIN → success.
 */

// Phone pose keyframes: [t, x, y, rx, ry, rz, scale]
const POSE: number[][] = [
  [19.45, 860, 1200, 18, -96, 0, 0.9],
  [20.65, 590, 1110, 8, -18, -2, 1],
  [22.25, 560, 1100, 6, -9, -1, 1],
  [23.9, 560, 1100, 6, -7, 0, 1],
  [25.55, 545, 1090, 10, 16, 2, 1],
  [26.1, 735, 1250, 12, -24, 4, 1.04],
  [32.5, 715, 1235, 9, -15, 3, 1.04],
  [33.15, 540, 1130, 6, -10, 0, 1],
  [36.6, 540, 1130, 5, 4, 0, 1],
  [37.55, 540, 1130, 5, 4, 0, 1],
  [38.15, 540, 1130, 6, -366, 0, 1],
  [40.9, 540, 1120, 4, -352, 0, 1],
  [41.75, 540, 1200, 10, -350, 0, 0.82],
];
const pose = (f: number, k: number) =>
  interpolate(f, POSE.map((p) => s(p[0])), POSE.map((p) => p[k]), {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: GLIDE,
  });

const CUR_T = [26.02, 27.25, 28.3, 29.29, 30.36, 31.56];
const ACCOUNT = "0123450193";

export const Product: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const float = Math.sin(t * 1.3) * 10;

  // ---- which currency (S5)
  let ci = 0;
  CUR_T.forEach((ct, i) => { if (t >= ct - 0.05) ci = i; });
  const cc = ORDER[ci];
  const flipP = prog(f, CUR_T[ci] - 0.2, CUR_T[ci] + 0.2, GLIDE);
  const prevCc = ORDER[Math.max(0, ci - 1)];
  const showCc = ci > 0 && flipP < 0.5 ? prevCc : cc;
  const flipAng = ci === 0 ? 0 : flipP < 0.5 ? flipP * 180 : (flipP - 1) * 180;

  // ---- screen content
  let screen = "";
  let dark = false;
  if (t < 22.3) screen = splash();
  else if (t < 23.95) {
    const counter = interpolate(f, [s(22.55), s(23.45)], [0, 248350], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    screen = dashboard({ cc: "ng", amount: money(counter, "₦"), tiles: prog(f, 22.45, 23.35, (x) => x), tx: prog(f, 23.0, 23.6, (x) => x) });
  } else if (t < 26.0) screen = countrySheet(prog(f, 23.95, 24.4, ARRIVE), prog(f, 24.1, 24.7, (x) => x), t >= 24.6);
  else if (t < 33.15) screen = dashboard({ cc: showCc, hideCard: true });
  else if (t < 36.6) {
    const n = Math.floor(interpolate(f, [s(33.9), s(35.0)], [0, 10], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    screen = recipient(ACCOUNT.slice(0, n), t > 33.75 && t < 35.9 && Math.floor(t * 3) % 2 === 0, t > 35.9);
  } else if (t < 37.85) screen = receipt(prog(f, 36.65, 37.0));
  else {
    dark = true;
    const sendN = Math.floor(interpolate(f, [s(38.25), s(38.9)], [0, 6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    const send = ["", "1", "15", "150", "1,500", "15,000", "150,000"][sendN];
    const recv = interpolate(f, [s(38.95), s(39.6)], [0, 99.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    screen = exchange(send, recv.toFixed(2), prog(f, 39.0, 39.45, GLIDE) * 180, t < 39.9);
  }
  void dark;
  const launch = prog(f, 22.3, 22.75, ARRIVE);

  // ---- pop-out layers (screen space 360 x 800)
  const pops: React.ReactNode[] = [];
  // S4 currency rows lift out of the glass
  if (t >= 24.55 && t < 26.05) {
    ORDER.forEach((c, i) => {
      const lift = prog(f, 24.55 + i * 0.07, 25.05 + i * 0.07, ARRIVE) * (1 - prog(f, 25.6, 26.0, LEAVE));
      const z = lift * (60 + i * 8);
      pops.push(
        <div key={"row" + i} style={{ position: "absolute", left: 18, top: 312 + i * 71, width: 324, height: 64, transform: `translateZ(${z}px) scale(${1 + lift * 0.07})`,
          boxShadow: `0 ${lift * 30}px ${lift * 40}px rgba(40,20,100,${0.25 * lift})`, borderRadius: 16 }}>
          <Html html={currencyRow(c, i === 0)} />
        </div>,
      );
    });
  }
  // S5 balance card pops out and flips per currency
  if (t >= 25.9 && t < 33.2) {
    const out = prog(f, 25.95, 26.5, ARRIVE) * (1 - prog(f, 32.6, 33.15, GLIDE));
    pops.push(
      <div key="bal" style={{ position: "absolute", left: 30, top: 108, width: 300, height: 150, borderRadius: 24,
        transform: `translateZ(${out * 150}px) scale(${1 + out * 0.16}) rotateX(${flipAng}deg)`,
        background: "linear-gradient(160deg,#6a2ae6,#4C0FD6)", boxShadow: `0 ${out * 40}px ${out * 60}px rgba(60,15,180,${0.45 * out})` }}>
        <Html html={balanceCard(showCc)} />
      </div>,
    );
  }
  // S6 suggestions + verified + success check
  if (t >= 34.95 && t < 35.95) {
    const p = pop(f, 35.0, 0.6);
    const o = prog(f, 35.75, 35.95, LEAVE);
    pops.push(
      <div key="sug" style={{ position: "absolute", left: 22, top: 405, transform: `translateZ(${p * 130}px) scale(${0.85 + p * 0.25})`, opacity: Math.min(1, p * 2) * (1 - o), transformOrigin: "50% 0" }}>
        <Html html={suggestions(prog(f, 35.05, 35.5, (x) => x), t > 35.55 ? 0 : -1)} />
      </div>,
    );
  }
  if (t >= 35.9 && t < 36.7) {
    const p = pop(f, 35.95, 0.6);
    const o = prog(f, 36.45, 36.7, LEAVE);
    pops.push(
      <div key="ver" style={{ position: "absolute", left: 15, top: 250, transform: `translateZ(${p * 170 - o * 170}px) scale(${0.8 + p * 0.28 - o * 0.2})`, opacity: Math.min(1, p * 2) * (1 - o) }}>
        <Html html={verifiedCard()} />
      </div>,
    );
  }
  if (t >= 36.6 && t < 37.9) {
    const p = pop(f, 36.65, 0.6);
    pops.push(
      <div key="chk" style={{ position: "absolute", left: 180 - 48, top: 110, width: 96, height: 96, borderRadius: "50%", background: "radial-gradient(circle,#19d39a,#0e9f6e)",
        display: "grid", placeItems: "center", transform: `translateZ(${p * 120}px) scale(${p})`, boxShadow: "0 0 0 14px rgba(16,185,129,0.22), 0 20px 50px rgba(16,185,129,0.5)" }}>
        <Icon n="check" size={52} color="#fff" sw={3.2} />
      </div>,
    );
  }
  // S6 exchange summary + PIN + success
  if (t >= 39.4 && t < 40.05) {
    const p = pop(f, 39.45, 0.6);
    const o = prog(f, 39.85, 40.05, LEAVE);
    pops.push(
      <div key="sum" style={{ position: "absolute", left: 20, top: 520, width: 320, padding: "16px 18px", borderRadius: 20, background: "#fff", fontFamily: HEAD, color: BRAND.ink,
        transform: `translateZ(${p * 150}px) scale(${0.85 + 0.25 * p})`, opacity: Math.min(1, p * 2) * (1 - o), boxShadow: "0 30px 60px rgba(30,10,80,0.35)", display: "flex", alignItems: "center", gap: 10 }}>
        <Flag c="ng" size={40} ring={2} /><div style={{ fontSize: 20, fontWeight: 800 }}>₦150,000</div>
        <Icon n="arrow-left-right" size={20} color={BRAND.purple} />
        <Flag c="us" size={40} ring={2} /><div style={{ fontSize: 20, fontWeight: 800, color: BRAND.green }}>$99.60</div>
      </div>,
    );
  }
  if (t >= 39.95 && t < 40.95) {
    const p = pop(f, 40.0, 0.6);
    const o = prog(f, 40.75, 40.95, LEAVE);
    const n = Math.min(4, Math.floor(interpolate(f, [s(40.25), s(40.75)], [0, 4.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
    pops.push(
      <div key="pin" style={{ position: "absolute", left: 10, top: 230, transform: `translateZ(${p * 160}px) scale(${0.8 + 0.26 * p})`, opacity: Math.min(1, p * 2) * (1 - o) }}>
        <Html html={pinSheet(n)} />
      </div>,
    );
  }
  if (t >= 40.9 && t < 41.9) {
    const p = pop(f, 40.95, 0.6);
    pops.push(
      <div key="ok" style={{ position: "absolute", left: 40, top: 280, width: 280, padding: "26px 20px", borderRadius: 26, background: "#fff", textAlign: "center", fontFamily: HEAD,
        transform: `translateZ(${p * 160}px) scale(${0.8 + 0.25 * p})`, opacity: Math.min(1, p * 2), boxShadow: "0 30px 70px rgba(16,120,90,0.35)" }}>
        <div style={{ width: 76, height: 76, margin: "0 auto", borderRadius: "50%", background: "radial-gradient(circle,#19d39a,#0e9f6e)", display: "grid", placeItems: "center", boxShadow: "0 0 0 12px rgba(16,185,129,0.18)" }}>
          <Icon n="check" size={42} color="#fff" sw={3.2} />
        </div>
        <div style={{ fontSize: 22, fontWeight: 800, color: BRAND.ink, marginTop: 14 }}>Converted</div>
        <div style={{ fontSize: 17, fontWeight: 600, color: BRAND.mute, marginTop: 4 }}>₦150,000 → $99.60</div>
      </div>,
    );
  }
  // taps (screen space)
  pops.push(<div key="taps" style={{ position: "absolute", inset: 0, transform: "translateZ(4px)" }}>
    <Tap x={180} y={98} at={23.9} size={44} />
    <Tap x={180} y={384} at={33.75} size={44} />
    <Tap x={170} y={470} at={35.6} size={44} />
    <Tap x={180} y={760} at={39.95} size={44} />
  </div>);

  const spin = t > 37.55 && t < 38.15;
  const ry = pose(f, 4);
  // show exchange when facing front again after the whip
  return (
    <AbsoluteFill>
      {/* flag-tinted light for the currency roll call */}
      {t > 25.9 && t < 33.2 ? (
        <div style={{ position: "absolute", left: 540 - 650, top: 300, width: 1300, height: 1300, borderRadius: "50%",
          background: `radial-gradient(circle, ${CUR[cc].color}38, transparent 65%)`, opacity: prog(f, 26, 26.5) * (1 - prog(f, 32.6, 33.1)) }} />
      ) : null}

      <Phone x={pose(f, 1)} y={pose(f, 2) + float} rx={pose(f, 3)} ry={ry} rz={pose(f, 5)} scale={pose(f, 6)} w={560}
        blur={spin ? Math.sin(prog(f, 37.55, 38.15, (x) => x) * Math.PI) * 6 : 0}
        opacity={prog(f, 19.45, 19.8)}
        pop={pops}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${t > 22.3 && t < 23 ? 0.94 + 0.06 * launch : 1})`, opacity: t > 22.3 && t < 23 ? launch : 1 }}>
          <Html html={screen} />
        </div>
      </Phone>

      {/* ---------- S4 copy ---------- */}
      <Headline y={150} at={19.79} out={22.1} wordTimes={[19.79, 20.46]}
        lines={[{ text: "Download", size: 80, weight: 700, color: BRAND.mute }, { text: "*Lazervault*", size: 126 }]} />
      {(() => {
        const p = pop(f, 21.45, 0.6);
        const o = prog(f, 22.05, 22.35, LEAVE);
        if (p <= 0 || o >= 1) return null;
        return <div style={{ position: "absolute", left: 90, top: 400, scale: String(p), transformOrigin: "0 50%", opacity: 1 - o, filter: `blur(${o * 10}px)` }}><PlayBadge scale={1} /></div>;
      })()}
      <Headline y={150} at={22.3} out={23.85} wordTimes={[22.3, 22.56, 22.73, 23.09]}
        lines={[{ text: "Create just", size: 80, weight: 700, color: BRAND.mute }, { text: "*one* *account*", size: 126 }]} />
      <Headline y={150} at={23.6} out={25.75} wordTimes={[23.62, 24.04, 24.19, 24.43, 25.01]}
        lines={[{ text: "Access up to", size: 80, weight: 700, color: BRAND.mute }, { text: "*six* currencies", size: 120 }]} />

      {/* ---------- S5 roll call (left column) ---------- */}
      <RollCall f={f} t={t} ci={ci} />

      {/* ---------- S6 copy ---------- */}
      <Headline y={140} at={33.16} out={36.25} wordTimes={[33.16, 33.26, 33.49, 34.82, 35.29, 35.53, 35.82]}
        lines={[{ text: "Send & receive", size: 80, weight: 700, color: BRAND.mute }, { text: "between banks", size: 110 }, { text: "in *Nigeria*", size: 110 }]} />
      <Headline y={140} at={36.72} out={37.75} wordTimes={[36.72, 36.91, 37.85]}
        lines={[{ text: "Make", size: 80, weight: 700, color: BRAND.mute }, { text: "*international*", size: 118 }, { text: "transfers", size: 118 }]} />
      <Headline y={140} at={38.16} out={39.95} wordTimes={[38.26, 38.49, 38.63, 39.0, 39.98]}
        lines={[{ text: "Move your money", size: 80, weight: 700, color: BRAND.mute }, { text: "across *currencies*", size: 106 }]} />
      <Headline y={140} at={40.4} out={41.45} wordTimes={[40.4, 40.63]}
        lines={[{ text: "With", size: 80, weight: 700, color: BRAND.mute }, { text: "*convenience*", size: 126 }]} />
    </AbsoluteFill>
  );
};

const RollCall: React.FC<{ f: number; t: number; ci: number }> = ({ f, t, ci }) => {
  if (t < 25.85 || t > 33.3) return null;
  const inP = prog(f, 25.9, 26.4, ARRIVE);
  const outP = prog(f, 32.55, 33.0, LEAVE);
  const c = ORDER[ci];
  const k = CUR[c];
  const sw = prog(f, CUR_T[ci] - 0.15, CUR_T[ci] + 0.35, ARRIVE);
  const prev = ci > 0 && sw < 1 ? ORDER[ci - 1] : null;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - outP, filter: `blur(${outP * 14}px)` }}>
      {/* big flag + name (slot roll) */}
      <div style={{ position: "absolute", left: 90, top: 150, width: 900, height: 560, overflow: "hidden" }}>
        {prev ? (
          <div style={{ position: "absolute", top: 0, left: 0, translate: `0px ${-sw * 220}px`, opacity: 1 - sw, filter: `blur(${sw * 16}px)` }}>
            <NameBlock c={prev} />
          </div>
        ) : null}
        <div style={{ position: "absolute", top: 0, left: 0, translate: `0px ${(1 - (ci === 0 ? inP : sw)) * 220}px`, opacity: ci === 0 ? inP : sw, filter: `blur(${(1 - (ci === 0 ? inP : sw)) * 16}px)` }}>
          <NameBlock c={c} />
        </div>
      </div>
      {/* progress list of all six */}
      <div style={{ position: "absolute", left: 90, top: 760 }}>
        {ORDER.map((o, i) => {
          const on = i <= ci;
          const cur = i === ci;
          const e = prog(f, 26.0 + i * 0.06, 26.5 + i * 0.06, ARRIVE);
          return (
            <div key={o} style={{ display: "flex", alignItems: "center", gap: 20, height: 108, opacity: e * (on ? 1 : 0.35), translate: `${(1 - e) * -40}px 0px` }}>
              <Flag c={o} size={cur ? 78 : 64} ring={3} />
              <span style={{ fontFamily: HEAD, fontSize: cur ? 48 : 40, fontWeight: 800, color: cur ? BRAND.purple : BRAND.ink, letterSpacing: "-0.02em" }}>{CUR[o].code}</span>
              {on && !cur ? <Icon n="circle-check" size={34} color={BRAND.green} sw={2.4} /> : null}
            </div>
          );
        })}
      </div>
      <div style={{ display: "none" }}>{k.name}</div>
    </div>
  );
};

const NameBlock: React.FC<{ c: string }> = ({ c }) => {
  const k = CUR[c];
  const [a, b] = k.name.includes(" ") ? [k.name.slice(0, k.name.lastIndexOf(" ")), k.name.slice(k.name.lastIndexOf(" ") + 1)] : [k.name, ""];
  return (
    <div style={{ fontFamily: HEAD }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <Flag c={c} size={150} ring={6} />
        <span style={{ fontSize: 46, fontWeight: 800, color: BRAND.purple, padding: "10px 24px", borderRadius: 40, background: "rgba(91,33,214,0.10)" }}>{k.code} · {k.sym}</span>
      </div>
      <div style={{ fontSize: 92, fontWeight: 700, color: BRAND.mute, letterSpacing: "-0.035em", marginTop: 34, lineHeight: 1 }}>{a}</div>
      <div style={{ fontSize: 132, fontWeight: 800, color: BRAND.ink, letterSpacing: "-0.045em", lineHeight: 1.05 }}>{b}</div>
    </div>
  );
};
