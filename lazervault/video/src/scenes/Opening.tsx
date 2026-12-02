import React from "react";
import { Video } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Chip, Flag, Icon } from "../components/Bits";
import { Headline } from "../components/Type";
import { Logo } from "../components/Phone";
import { HEAD } from "../lib/fonts";
import { ARRIVE, BRAND, GLIDE, LEAVE, mix, pop, prog, s } from "../lib/motion";
import { ORDER } from "../ui/ui";

/**
 * 0.0 – 13.9 s. Hook (pain, real footage in a rounded frame with banking struggles swiping through)
 * → the frame morphs into a prompt pill ("What if") → the pill grows into the one-account card
 * → six real flags burst out of it → everything is pulled into the card for the turn.
 */

type ChipSpec = {
  icon: string; text: string; sub: string; tone: "red" | "amber" | "grey";
  inAt: number; outAt: number; y: number; from: "l" | "r"; rest: number; rot: number;
};
const CHIPS: ChipSpec[] = [
  { icon: "hourglass", text: "Transfer pending", sub: "Expected in 48 hrs", tone: "amber", inAt: 1.1, outAt: 3.4, y: 590, from: "r", rest: 380, rot: -3 },
  { icon: "wifi-off", text: "Network error", sub: "Please try again later", tone: "red", inAt: 1.5, outAt: 3.7, y: 860, from: "l", rest: 36, rot: 2.5 },
  { icon: "building-2", text: "Visit a branch", sub: "to verify your account", tone: "grey", inAt: 2.0, outAt: 3.85, y: 1210, from: "r", rest: 400, rot: -2 },
  { icon: "file-warning", text: "Form 3 of 7", sub: "Upload a utility bill", tone: "amber", inAt: 2.45, outAt: 4.0, y: 1420, from: "l", rest: 50, rot: 2 },
];

const APPS = [
  { name: "Bank app", g: "linear-gradient(140deg,#9aa3b5,#5d6578)", icon: "landmark", x: 70, y: 640, r: -10, at: 3.85 },
  { name: "Wallet app", g: "linear-gradient(140deg,#b7a99a,#7a6a5c)", icon: "wallet", x: 790, y: 900, r: 9, at: 4.05 },
  { name: "Bank app 2", g: "linear-gradient(140deg,#93b1a4,#557466)", icon: "building-2", x: 110, y: 1300, r: 7, at: 4.25 },
];

export const Opening: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;

  // ---------- video frame → pill → card geometry ----------
  const inP = prog(f, 0, 0.8, ARRIVE);
  const morph = prog(f, 6.95, 7.6, GLIDE); // frame -> pill
  const grow = prog(f, 9.55, 10.25, GLIDE); // pill -> card
  const pull = prog(f, 13.15, 13.75, GLIDE); // card collapses for the turn
  const W = mix(morph, 900, 660) + grow * (780 - 660);
  const H = mix(morph, 1040, 150) + grow * (480 - 150);
  const cx = 540;
  const cy = mix(morph, 1080, 1010) + grow * (1100 - 1010);
  const R = mix(morph, 64, 75) + grow * (44 - 75);
  const cardScale = (0.88 + 0.12 * inP) * (1 - pull * 0.75);
  const gray = prog(f, 6.55, 6.9, ARRIVE);
  const vidO = 1 - prog(f, 7.0, 7.35, ARRIVE);
  const pushIn = 1.08 + 0.12 * prog(f, 0, 7, (x) => x);

  // card contents
  const pillTxt = prog(f, 7.35, 7.8) * (1 - prog(f, 9.5, 9.7, LEAVE));
  const cardTxt = prog(f, 10.0, 10.6);

  // flags burst
  const flagsOut = (i: number) => pop(f, 11.35 + i * 0.09, 0.7);
  const orbit = (t - 11.4) * 0.22;

  return (
    <AbsoluteFill>
      {/* ---------- headlines ---------- */}
      <Headline y={150} at={0.95} out={1.75} wordTimes={[0.72, 0.94, 1.2, 1.72]}
        lines={[{ text: "Tired of", size: 76, weight: 700, color: BRAND.mute }, { text: "transfer *delays?*", size: 116 }]} />
      <Headline y={150} at={1.85} out={3.55} wordTimes={[1.89, 2.75, 3.12]}
        lines={[{ text: "*Complicated*", size: 116 }, { text: "banking processes", size: 84, weight: 700 }]} />
      <Headline y={150} at={3.8} out={5.3} wordTimes={[3.84, 4.69, 5.13]}
        lines={[{ text: "Juggling", size: 76, weight: 700, color: BRAND.mute }, { text: "*multiple* *accounts*", size: 100 }]} />
      <Headline y={150} at={5.4} out={6.95} wordTimes={[5.43, 5.61, 5.92, 6.02, 6.22]}
        lines={[{ text: "Just to move", size: 76, weight: 700, color: BRAND.mute }, { text: "your *money?*", size: 124 }]} />
      <Headline y={360} x={0} width={1080} align="center" at={7.25} out={9.45} wordTimes={[7.25, 7.49, 7.59, 7.87, 7.97, 8.2, 8.46, 8.56, 8.83, 9.13]}
        lines={[{ text: "What if there's a", size: 76, weight: 700, color: BRAND.mute }, { text: "*better* *way*", size: 150 }, { text: "to manage your money?", size: 64, weight: 700, color: BRAND.mute }]} />
      <Headline y={250} x={0} width={1080} align="center" at={9.79} out={11.2} wordTimes={[9.79, 10.03, 10.13, 10.49]}
        lines={[{ text: "What if", size: 76, weight: 700, color: BRAND.mute }, { text: "*one* *account*", size: 140 }]} />
      <Headline y={250} x={0} width={1080} align="center" at={11.3} out={13.1} wordTimes={[11.39, 11.68, 12.09, 12.19, 12.57]}
        lines={[{ text: "access to", size: 76, weight: 700, color: BRAND.mute }, { text: "*six* different", size: 128 }, { text: "currencies?", size: 128 }]} />

      {/* ---------- behind-card: app tiles juggling ---------- */}
      {APPS.map((a, i) => {
        const p = pop(f, a.at, 0.6);
        const o = prog(f, 5.25, 5.6, LEAVE);
        if (p <= 0 || o >= 1) return null;
        const jig = Math.sin((t - a.at) * 7 + i) * 6;
        const bob = Math.sin((t - a.at) * 5 + i * 2) * 12;
        return (
          <div key={i} style={{
            position: "absolute", left: a.x, top: a.y + bob, width: 210, height: 210, borderRadius: 52, background: a.g,
            boxShadow: "0 30px 60px rgba(40,20,90,0.25), inset 0 2px 0 rgba(255,255,255,0.35)",
            display: "grid", placeItems: "center", rotate: `${a.r + jig}deg`, scale: String(p * (1 - o * 0.6)), opacity: 1 - o, zIndex: 3,
          }}>
            <Icon n={a.icon} size={96} color="rgba(255,255,255,0.92)" sw={1.8} />
          </div>
        );
      })}

      {/* ---------- the morphing frame ---------- */}
      <div style={{
        position: "absolute", left: cx - W / 2, top: cy - H / 2, width: W, height: H, borderRadius: R,
        overflow: "hidden", scale: String(cardScale), opacity: Math.min(1, inP * 2) * (1 - prog(f, 13.6, 13.8)),
        transform: `perspective(2000px) rotateX(${(1 - inP) * 16}deg)`,
        filter: `blur(${(1 - inP) * 18}px)`,
        boxShadow: `0 ${40 - morph * 10}px ${90 - morph * 30}px rgba(60,20,140,${0.28 - morph * 0.05}), 0 0 0 ${8 - morph * 6}px rgba(255,255,255,0.9)`,
        background: "linear-gradient(135deg,#6A2AE6 0%,#5B21D6 50%,#4A0FD0 100%)",
        zIndex: 2,
      }}>
        {vidO > 0 ? (
          <div style={{ position: "absolute", inset: 0, opacity: vidO }}>
            <Sequence durationInFrames={s(7.6)} layout="none">
              <Video src={staticFile("woman.mp4")} muted style={{
                position: "absolute", width: 1850, height: 1040, left: -620 + morph * 120, top: 0, objectFit: "cover",
                scale: String(pushIn), filter: `grayscale(${gray}) contrast(${1.05 - gray * 0.05}) brightness(${1 - gray * 0.12})`,
              }} />
            </Sequence>
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(26,11,61,0) 55%,rgba(26,11,61,0.35))" }} />
          </div>
        ) : null}
        {/* prompt pill content */}
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", padding: "0 26px", gap: 22, opacity: pillTxt }}>
          <span style={{ width: 98, height: 98, borderRadius: "50%", background: "rgba(255,255,255,0.18)", display: "grid", placeItems: "center" }}>
            <Icon n="sparkles" size={50} color="#fff" sw={2} />
          </span>
          <span style={{ fontFamily: HEAD, fontSize: 44, fontWeight: 700, color: "#fff", flex: 1, letterSpacing: "-0.01em" }}>
            {"A better way to move money".slice(0, Math.floor(prog(f, 7.6, 8.9, (x) => x) * 26))}
          </span>
          <span style={{ width: 82, height: 82, borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center" }}>
            <Icon n="arrow-up-right" size={40} color={BRAND.purple} sw={2.6} />
          </span>
        </div>
        {/* one-account card content */}
        <div style={{ position: "absolute", inset: 0, padding: 44, opacity: cardTxt, color: "#fff", fontFamily: HEAD }}>
          <div style={{ position: "absolute", width: 420, height: 420, borderRadius: "50%", background: "rgba(255,255,255,0.08)", right: -120, top: -170 }} />
          <div style={{ position: "absolute", width: 260, height: 260, borderRadius: "50%", background: "rgba(255,140,40,0.18)", left: -80, bottom: -150, filter: "blur(10px)" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Logo size={74} />
            <span style={{ fontSize: 40, fontWeight: 800 }}>Lazervault</span>
            <span style={{ marginLeft: "auto", fontSize: 26, fontWeight: 600, padding: "8px 18px", borderRadius: 30, background: "rgba(255,255,255,0.18)" }}>Personal</span>
          </div>
          <div style={{ fontSize: 30, opacity: 0.75, marginTop: 70, fontWeight: 600 }}>One account</div>
          <div style={{ fontSize: 84, fontWeight: 800, letterSpacing: "-0.03em", marginTop: 4 }}>Chidinma O.</div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 34, fontSize: 32, opacity: 0.85, fontWeight: 600 }}>
            <span>•••• 4721</span><span>6 currencies</span>
          </div>
        </div>
      </div>

      {/* ---------- six real flags burst from behind the card ---------- */}
      {ORDER.map((c, i) => {
        const p = flagsOut(i);
        if (p <= 0) return null;
        const base = -Math.PI / 2 + (i - 2.5) * 0.0 + (i * Math.PI * 2) / 6 + orbit;
        const rx = 455, ry = 420;
        const pin = 1 - pull;
        const px = 540 + Math.cos(base) * rx * p * pin;
        const py = 1100 + Math.sin(base) * ry * p * pin;
        const depth = 0.85 + 0.15 * Math.sin(base);
        const size = 168 * depth;
        return (
          <div key={c} style={{ position: "absolute", left: px - size / 2, top: py - size / 2 + Math.sin(t * 2 + i) * 8, zIndex: Math.sin(base) > 0.3 ? 4 : 1, scale: String(Math.min(1.08, p)), opacity: Math.min(1, p * 2) * (1 - prog(f, 13.55, 13.75)) }}>
            <Flag c={c} size={size} />
          </div>
        );
      })}

      {/* ---------- pain chips swiping through ---------- */}
      {CHIPS.map((c, i) => {
        const a = prog(f, c.inAt, c.inAt + 0.55, ARRIVE);
        const e = prog(f, c.outAt, c.outAt + 0.45, LEAVE);
        if (a <= 0 || e >= 1) return null;
        const dir = c.from === "r" ? 1 : -1;
        const x = c.rest + dir * (1 - a) * 700 - dir * (t - c.inAt) * 22 + dir * e * 900;
        return (
          <Chip key={i} icon={c.icon} text={c.text} sub={c.sub} tone={c.tone} scale={1.3}
            style={{ left: x, top: c.y + Math.sin((t + i) * 2.2) * 8, rotate: `${c.rot * a}deg`, zIndex: 5, filter: `blur(${(1 - a) * 14 + e * 16}px)`, opacity: Math.min(1, a * 1.6) }} />
        );
      })}
      {/* switching apps chip */}
      {(() => {
        const a = prog(f, 4.3, 4.8, ARRIVE);
        const e = prog(f, 5.25, 5.6, LEAVE);
        if (a <= 0 || e >= 1) return null;
        return <Chip icon="refresh-cw" text="Switching apps…" sub="3 logins, 3 OTPs" tone="grey" scale={1.25}
          style={{ left: 400, top: 1440 + (1 - a) * 80, zIndex: 5, opacity: a * (1 - e), filter: `blur(${(1 - a) * 12 + e * 12}px)` }} />;
      })()}
      {/* transfer failed — the sting */}
      {(() => {
        const p = pop(f, 5.95, 0.55);
        const e = prog(f, 6.95, 7.3, LEAVE);
        if (p <= 0 || e >= 1) return null;
        const shake = f < s(6.35) ? Math.sin(f * 2.4) * 10 * (1 - prog(f, 5.95, 6.35)) : 0;
        return <Chip icon="circle-x" text="Transfer failed" sub="₦45,000 · reversal in 3–5 days" tone="red" scale={1.4}
          style={{ left: 110 + shake, top: 1300, zIndex: 6, scale: String(p), opacity: 1 - e, filter: `blur(${e * 14}px) grayscale(${gray * 0.6})` }} />;
      })()}
    </AbsoluteFill>
  );
};
