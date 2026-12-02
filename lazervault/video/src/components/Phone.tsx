import React from "react";
import { staticFile } from "remotion";

/**
 * Samsung Galaxy S-series style 3D phone built from CSS 3D:
 * flat titanium frame (extruded slices), near-borderless screen, centred punch-hole,
 * back glass with vertical lens column, side keys, moving glass reflection and a soft
 * contact shadow. Screen content is authored at 360 x 800 and scaled to fit.
 * `pop` children live in screen space (360 x 800) and can be pushed toward camera with translateZ.
 */
export type PhoneProps = {
  x: number; // centre x in px
  y: number; // centre y in px
  w?: number; // phone width in px
  rx?: number;
  ry?: number;
  rz?: number;
  scale?: number;
  opacity?: number;
  blur?: number;
  perspective?: number;
  children?: React.ReactNode; // screen content (360x800)
  pop?: React.ReactNode; // 3D pop-out layers (360x800 space)
  shadow?: number;
  glare?: number;
};

const SLICES = 26;

export const Phone: React.FC<PhoneProps> = ({
  x,
  y,
  w = 520,
  rx = 0,
  ry = 0,
  rz = 0,
  scale = 1,
  opacity = 1,
  blur = 0,
  perspective = 2600,
  children,
  pop,
  shadow = 1,
  glare = 1,
}) => {
  const h = w * 2.165;
  const r = w * 0.115;
  const t = w * 0.1;
  const b = w * 0.026;
  const sw = w - 2 * b;
  const sh = h - 2 * b;
  const k = sw / 360;
  // light from top-left: edge brightness depends on which side faces the camera
  const side = Math.sin((ry * Math.PI) / 180);
  const edge = `linear-gradient(90deg,#5d6068 0%,#c9ccd3 6%,#8e929b 22%,#b8bcc4 50%,#9a9ea7 78%,#eef0f4 94%,#62656d 100%)`;
  const glareX = 30 - ry * 1.6 + rz * 0.5;
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        perspective,
        opacity,
        filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
      }}
    >
      {/* contact shadow (2D, under the device) */}
      <div
        style={{
          position: "absolute",
          left: w * 0.08 + ry * 2,
          top: h * 0.9 + rx * 3,
          width: w * 0.84,
          height: w * 0.22,
          borderRadius: "50%",
          background: "rgba(40,20,90,0.35)",
          filter: `blur(${w * 0.09}px)`,
          opacity: 0.55 * shadow * scale,
          transform: `scale(${scale}) translateY(${(scale - 1) * h * 0.3}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformStyle: "preserve-3d",
          transform: `scale(${scale}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`,
        }}
      >
        {/* extruded titanium frame */}
        {Array.from({ length: SLICES }).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: r,
              background: edge,
              transform: `translateZ(${-(i / (SLICES - 1)) * t}px)`,
              filter: `brightness(${0.92 + 0.18 * side * (i % 2 ? 1 : 0.9)})`,
            }}
          />
        ))}
        {/* side keys (right edge) */}
        {[0.25, 0.36].map((p, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: w - 3,
              top: h * p,
              width: t * 0.9,
              height: i === 0 ? h * 0.085 : h * 0.05,
              borderRadius: 6,
              background: "linear-gradient(90deg,#7f838c,#d7dae0,#8b8f98)",
              transform: `rotateY(90deg) translateZ(${-t * 0.05}px) translateX(${t * 0.05}px)`,
              transformOrigin: "left center",
            }}
          />
        ))}
        {/* back glass */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: r,
            transform: `translateZ(${-t - 0.5}px) rotateY(180deg)`,
            background: "linear-gradient(150deg,#d9dbe6 0%,#b9bccb 45%,#a4a8b8 100%)",
            backfaceVisibility: "hidden",
            overflow: "hidden",
          }}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: w * 0.1,
                top: h * 0.035 + i * w * 0.2,
                width: w * 0.17,
                height: w * 0.17,
                borderRadius: "50%",
                background: "radial-gradient(circle at 40% 35%,#3b3f55 0%,#0b0c12 55%,#000 70%)",
                boxShadow: `0 0 0 ${w * 0.012}px #8d909c, 0 0 0 ${w * 0.02}px #c9ccd6`,
              }}
            />
          ))}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(${110 + ry}deg, transparent 35%, rgba(255,255,255,0.45) 50%, transparent 65%)`,
            }}
          />
        </div>
        {/* front: black glass bezel + screen */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: r,
            background: "#050507",
            transform: "translateZ(0.6px)",
            boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.18)",
            backfaceVisibility: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: b,
              top: b,
              width: sw,
              height: sh,
              borderRadius: r - b,
              overflow: "hidden",
              background: "#fff",
            }}
          >
            <div style={{ width: 360, height: 800, transform: `scale(${k})`, transformOrigin: "0 0", position: "relative" }}>
              {children}
            </div>
            {/* punch-hole camera */}
            <div
              style={{
                position: "absolute",
                left: sw / 2 - w * 0.019,
                top: w * 0.026,
                width: w * 0.038,
                height: w * 0.038,
                borderRadius: "50%",
                background: "radial-gradient(circle at 40% 35%,#2a2d3d,#000 60%)",
                boxShadow: "0 0 0 2px rgba(0,0,0,0.6)",
              }}
            />
            {/* glass glare */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                opacity: 0.55 * glare,
                background: `linear-gradient(115deg, transparent ${glareX - 18}%, rgba(255,255,255,0.32) ${glareX}%, transparent ${glareX + 14}%)`,
                mixBlendMode: "screen",
              }}
            />
          </div>
        </div>
        {/* pop-out layers in screen space */}
        <div
          style={{
            position: "absolute",
            left: b,
            top: b,
            width: 360,
            height: 800,
            transform: `scale(${k}) translateZ(1px)`,
            transformOrigin: "0 0",
            transformStyle: "preserve-3d",
          }}
        >
          {pop}
        </div>
      </div>
    </div>
  );
};

export const Logo: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <img src={staticFile("logo.png")} style={{ width: size, height: size * 0.983, objectFit: "contain", ...style }} />
);

/** Extruded 3D ribbon logo: stacked depth slices behind the face give it real thickness when it turns. */
export const Logo3D: React.FC<{ size: number; ry: number; rx?: number; rz?: number; glow?: number }> = ({ size, ry, rx = 0, rz = 0, glow = 1 }) => {
  const depth = size * 0.07;
  const N = 14;
  return (
    <div style={{ width: size, height: size, perspective: size * 4 }}>
      <div style={{ position: "relative", width: size, height: size, transformStyle: "preserve-3d", transform: `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)` }}>
        {Array.from({ length: N }).map((_, i) => (
          <img
            key={i}
            src={staticFile("logo.png")}
            style={{
              position: "absolute", inset: 0, width: size, height: size, objectFit: "contain",
              transform: `translateZ(${-(i / (N - 1)) * depth}px)`,
              filter: i === 0 ? `drop-shadow(0 ${size * 0.06}px ${size * 0.1}px rgba(76,15,214,${0.35 * glow}))` : `brightness(${0.55 - i * 0.015}) saturate(1.2)`,
            }}
          />
        ))}
        <img src={staticFile("logo.png")} style={{ position: "absolute", inset: 0, width: size, height: size, objectFit: "contain", transform: "translateZ(0.5px)",
          WebkitMaskImage: `linear-gradient(${110 + ry * 0.8}deg, transparent 35%, black 50%, transparent 65%)`, maskImage: `linear-gradient(${110 + ry * 0.8}deg, transparent 35%, black 50%, transparent 65%)`, filter: "brightness(1.8) saturate(0.6)", opacity: 0.55 }} />
      </div>
    </div>
  );
};
