import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

/**
 * One lit, light world: soft lavender-white base with slow-drifting brand light
 * (purple from top-left, warm orange from bottom-right) and fine grain.
 * `tint` lets a scene push a colour glow in (e.g. flag colours) without leaving the world.
 */
export const Background: React.FC<{ tint?: string; tintAmt?: number; warm?: number }> = ({
  tint = "#7C3AED",
  tintAmt = 0,
  warm = 1,
}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const bx = 18 + Math.sin(t * 0.21) * 8;
  const by = 12 + Math.cos(t * 0.17) * 6;
  const ox = 86 + Math.sin(t * 0.15 + 1) * 6;
  const oy = 92 + Math.cos(t * 0.19) * 5;
  return (
    <AbsoluteFill style={{ background: "#F7F5FF", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 42% at ${bx}% ${by}%, rgba(139,92,246,0.30), rgba(139,92,246,0) 70%),
            radial-gradient(55% 38% at ${ox}% ${oy}%, rgba(255,140,40,${0.26 * warm}), rgba(255,140,40,0) 70%),
            radial-gradient(70% 45% at 50% 55%, rgba(255,255,255,0.9), rgba(255,255,255,0) 70%),
            linear-gradient(180deg, #F3EEFF 0%, #FBFAFF 45%, #FFF6EE 100%)`,
        }}
      />
      {tintAmt > 0 ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(55% 35% at 50% 42%, ${tint}, transparent 72%)`,
            opacity: tintAmt,
          }}
        />
      ) : null}
      {/* faint dot grid for depth */}
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(91,33,214,0.10) 1.6px, transparent 1.8px)",
          backgroundSize: "44px 44px",
          backgroundPosition: `${(t * 6) % 44}px ${(t * 3) % 44}px`,
          maskImage: "radial-gradient(70% 55% at 50% 50%, transparent 30%, black 100%)",
          WebkitMaskImage: "radial-gradient(70% 55% at 50% 50%, transparent 30%, black 100%)",
          opacity: 0.6,
        }}
      />
      <Grain />
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.05 }) => {
  const f = useCurrentFrame();
  const seed = f % 6;
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: "multiply", pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};
