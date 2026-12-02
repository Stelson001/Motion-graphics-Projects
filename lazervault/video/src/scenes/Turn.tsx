import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Bloom, Flag } from "../components/Bits";
import { Logo } from "../components/Phone";
import { Headline } from "../components/Type";
import { HEAD } from "../lib/fonts";
import { ARRIVE, BRAND, GLIDE, LEAVE, mix, prog } from "../lib/motion";
import { ORDER } from "../ui/ui";

/**
 * 13.6 – 20.0 s. THE TURN. Light bloom → 3D ribbon logo lands → multiple grey bank cards
 * get struck and collapse into one Lazervault card → the card lies back in 3D and the six
 * real flags orbit it ("a world of financial possibilities") → card whips up and away.
 */
const BANKS = [
  { name: "Bank A", g: "linear-gradient(135deg,#a9b0bf,#6f7789)" },
  { name: "Bank B", g: "linear-gradient(135deg,#b9b1a6,#857a6c)" },
  { name: "Bank C", g: "linear-gradient(135deg,#a5bdb2,#64806f)" },
];

export const Turn: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;

  // logo hero
  const lIn = prog(f, 13.75, 14.75, ARRIVE);
  const lUp = prog(f, 14.7, 15.4, GLIDE);
  const logoSize = mix(lUp, 430, 190);
  const logoY = mix(lUp, 640, 150);
  const word = prog(f, 14.1, 14.6) * (1 - prog(f, 14.65, 14.95, LEAVE));

  // bank cards
  const bIn = (i: number) => prog(f, 15.0 + i * 0.12, 15.6 + i * 0.12, ARRIVE);
  const merge = prog(f, 15.85, 16.45, GLIDE);
  const flip = prog(f, 16.15, 16.75, ARRIVE);
  const lie = prog(f, 16.9, 17.7, GLIDE); // card lies back into 3D orbit plane
  const whip = prog(f, 19.2, 19.6, LEAVE);
  const strike = prog(f, 15.45, 15.8, ARRIVE);

  const cardY = mix(lie, 1180, 1120) - whip * 1400;

  return (
    <AbsoluteFill>
      {/* glow behind logo */}
      <div style={{ position: "absolute", left: 540 - 520, top: logoY + logoSize / 2 - 520, width: 1040, height: 1040, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(124,58,237,0.32), rgba(255,122,0,0.10) 45%, transparent 70%)", opacity: lIn * (1 - lUp * 0.6), scale: String(0.7 + 0.3 * lIn) }} />
      {/* 3D ribbon logo */}
      <div style={{ position: "absolute", left: 540 - logoSize / 2, top: logoY, width: logoSize, height: logoSize, perspective: 1600, opacity: Math.min(1, lIn * 2) * (1 - whip) }}>
        <div style={{ transform: `rotateY(${(1 - lIn) * 75}deg) rotateZ(${(1 - lIn) * -18}deg) scale(${0.55 + 0.45 * lIn})`, filter: `blur(${(1 - lIn) * 16}px) drop-shadow(0 ${30 * (1 - lUp) + 10}px ${40 - lUp * 20}px rgba(76,15,214,0.35))` }}>
          <Logo size={logoSize} />
        </div>
      </div>
      {/* wordmark */}
      <div style={{ position: "absolute", top: 1110, left: 0, right: 0, textAlign: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 150, letterSpacing: "-0.045em", color: BRAND.ink }}>
        {"Lazervault".split("").map((ch, i) => {
          const p = prog(f, 14.1 + i * 0.03, 14.6 + i * 0.03, ARRIVE);
          return <span key={i} style={{ display: "inline-block", opacity: Math.min(1, p * 2) * (word > 0 ? 1 : 0) * (1 - prog(f, 14.65, 14.95, LEAVE)), filter: `blur(${(1 - p) * 14}px)`, translate: `0px ${(1 - p) * 40}px` }}>{ch}</span>;
        })}
      </div>

      {/* headline A */}
      <Headline y={430} at={14.83} out={16.55} wordTimes={[14.83, 14.95, 15.09, 15.35, 15.84, 15.95]}
        lines={[{ text: "You don't need", size: 80, weight: 700, color: BRAND.mute }, { text: "multiple bank", size: 112 }, { text: "accounts", size: 112 }]} />
      {/* strike through "multiple" */}
      <div style={{ position: "absolute", left: 82, top: 430 + 82 + 60, height: 14, borderRadius: 8, width: 455 * strike, background: BRAND.orange, opacity: 1 - prog(f, 16.55, 16.9, LEAVE), boxShadow: "0 6px 16px rgba(255,122,0,0.4)" }} />
      {/* headline B */}
      <Headline y={150 + 230} x={0} width={1080} align="center" at={16.64} out={19.3} wordTimes={[16.64, 17.28, 17.38, 17.53, 17.82, 18.48]}
        lines={[{ text: "Experience a", size: 76, weight: 700, color: BRAND.mute }, { text: "*world* of", size: 132 }, { text: "possibilities", size: 112 }]} />

      {/* orbit path + flags (behind) */}
      <OrbitPath f={f} lie={lie} whip={whip} back />
      <OrbitFlags f={f} t={t} lie={lie} whip={whip} front={false} />

      {/* grey bank cards → one Lazervault card */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, perspective: 2200 }}>
        {BANKS.map((b, i) => {
          const p = bIn(i);
          if (p <= 0) return null;
          const fanX = (i - 1) * 120 * (1 - merge);
          const fanY = (i - 1) * 70 * (1 - merge) + (1 - p) * 500;
          const rot = (i - 1) * 9 * (1 - merge);
          return (
            <div key={i} style={{
              position: "absolute", left: 540 - 300 + fanX, top: 1180 - 185 + fanY, width: 600, height: 370, borderRadius: 40, background: b.g,
              rotate: `${rot}deg`, opacity: p * (1 - prog(f, 16.3, 16.6)), filter: `blur(${(1 - p) * 14}px) grayscale(${merge})`,
              boxShadow: "0 30px 60px rgba(40,20,90,0.22)", padding: 36, fontFamily: HEAD, color: "rgba(255,255,255,0.9)",
              zIndex: i,
            }}>
              <div style={{ fontSize: 40, fontWeight: 800 }}>{b.name}</div>
              <div style={{ position: "absolute", bottom: 34, left: 36, fontSize: 32, fontWeight: 600, letterSpacing: "0.08em" }}>•••• {[2291, 8810, 4402][i]}</div>
              <div style={{ position: "absolute", top: 34, right: 36, width: 80, height: 60, borderRadius: 12, background: "rgba(255,255,255,0.35)" }} />
            </div>
          );
        })}
        {/* the one card */}
        <div style={{
          position: "absolute", left: 540 - 300, top: cardY - 185, width: 600, height: 370, borderRadius: 40,
          transformStyle: "preserve-3d",
          transform: `rotateX(${lie * 58}deg) rotateY(${(1 - flip) * 180}deg) scale(${1 + lie * 0.12})`,
          opacity: flip > 0 ? 1 : 0, filter: `blur(${whip * 20}px)`,
        }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 40, backfaceVisibility: "hidden", overflow: "hidden",
            background: "linear-gradient(135deg,#6A2AE6 0%,#5B21D6 55%,#4A0FD0 100%)", boxShadow: "0 40px 80px rgba(76,15,214,0.4)", padding: 36, fontFamily: HEAD, color: "#fff" }}>
            <div style={{ position: "absolute", width: 330, height: 330, borderRadius: "50%", background: "rgba(255,255,255,0.09)", right: -90, top: -140 }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}><Logo size={64} /><span style={{ fontSize: 36, fontWeight: 800 }}>Lazervault</span></div>
            <div style={{ position: "absolute", bottom: 34, left: 36, fontSize: 32, fontWeight: 600, letterSpacing: "0.08em" }}>•••• 4721</div>
            <div style={{ position: "absolute", bottom: 30, right: 36, fontSize: 28, fontWeight: 700, padding: "8px 18px", borderRadius: 24, background: "rgba(255,255,255,0.2)" }}>One account</div>
          </div>
        </div>
      </div>

      {/* orbiting flags (front half drawn after card) */}
      <OrbitFlags f={f} t={t} lie={lie} whip={whip} front />
      <OrbitPath f={f} lie={lie} whip={whip} />

      <Bloom at={13.75} dur={1.0} />
    </AbsoluteFill>
  );
};

const OrbitPath: React.FC<{ f: number; lie: number; whip: number; back?: boolean }> = ({ lie, whip, back }) => {
  if (lie <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: lie * (1 - whip) * 0.9 }}>
      <defs>
        <linearGradient id="op" x1="0" x2="1"><stop offset="0" stopColor="#7C3AED" /><stop offset="1" stopColor="#FF7A00" /></linearGradient>
      </defs>
      <path
        d={back ? "M 70 1120 A 470 170 0 0 1 1010 1120" : "M 70 1120 A 470 170 0 0 0 1010 1120"}
        fill="none" stroke="url(#op)" strokeWidth={4} strokeDasharray="2 14" strokeLinecap="round"
        pathLength={1} style={{ strokeDasharray: back ? "0.004 0.018" : "0.004 0.018" }}
      />
    </svg>
  );
};

const OrbitFlags: React.FC<{ f: number; t: number; lie: number; whip: number; front: boolean }> = ({ f, t, lie, whip, front }) => {
  if (lie <= 0) return null;
  return (
    <>
      {ORDER.map((c, i) => {
        const a = (i / 6) * Math.PI * 2 + (t - 17) * 0.75;
        const depth = Math.sin(a); // >0 front
        const x = 540 + Math.cos(a) * 470;
        const y = 1120 + depth * 170 - whip * 1400;
        const size = 150 * (0.78 + 0.3 * (depth + 1) / 2);
        if ((depth > 0) !== front) return null;
        const appear = prog(f, 17.0 + i * 0.07, 17.6 + i * 0.07, ARRIVE);
        return (
          <div key={c} style={{ position: "absolute", left: x - size / 2, top: y - size / 2, scale: String(appear), opacity: appear * (1 - whip) * (0.75 + 0.25 * (depth + 1) / 2), zIndex: depth > 0 ? 10 : 0, filter: `blur(${depth < -0.5 ? 1.5 : 0}px)` }}>
            <Flag c={c} size={size} />
          </div>
        );
      })}
    </>
  );
};
