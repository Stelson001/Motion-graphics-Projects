import React from "react";
import { useCurrentFrame } from "remotion";
import { HEAD } from "../lib/fonts";
import { ARRIVE, BRAND, LEAVE, prog, s } from "../lib/motion";

/**
 * Kinetic headline: words arrive blurred and resolve sharp (fast attack, long settle),
 * 90 ms stagger, land ~150 ms before the VO word. `*word*` marks the accent word (brand gradient).
 * Lines are given as an array so the layout is art-directed (offset second line like the references).
 */
export type Line = { text: string; size?: number; indent?: number; weight?: number; color?: string };

export const Headline: React.FC<{
  lines: Line[];
  at: number; // seconds: when first word lands
  out?: number; // seconds: when it leaves
  x?: number;
  y: number;
  align?: "left" | "center";
  stagger?: number;
  width?: number;
  exitStyle?: "up" | "blur" | "wheel";
  wordTimes?: number[]; // optional absolute land times per word
}> = ({ lines, at, out, x = 90, y, align = "left", stagger = 0.09, width = 900, exitStyle = "wheel", wordTimes }) => {
  const f = useCurrentFrame();
  let wi = 0;
  const outP = out !== undefined ? prog(f, out, out + 0.4, LEAVE) : 0;
  if (outP >= 1) return null;
  if (f < s(at - 0.6)) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        fontFamily: HEAD,
        textAlign: align,
        opacity: 1 - outP,
        translate: `0px ${exitStyle === "wheel" ? -outP * 70 : exitStyle === "up" ? -outP * 30 : 0}px`,
        filter: outP > 0 ? `blur(${outP * 16}px)` : undefined,
      }}
    >
      {lines.map((ln, li) => (
        <div
          key={li}
          style={{
            fontSize: ln.size ?? 104,
            fontWeight: ln.weight ?? 800,
            letterSpacing: "-0.035em",
            lineHeight: 1.02,
            color: ln.color ?? BRAND.ink,
            paddingLeft: ln.indent ?? 0,
            whiteSpace: "nowrap",
          }}
        >
          {ln.text.split(" ").map((w, i) => {
            const idx = wi++;
            const t0 = wordTimes?.[idx] !== undefined ? wordTimes[idx] - 0.15 : at + idx * stagger;
            const p = prog(f, t0, t0 + 0.55, ARRIVE);
            const accent = w.startsWith("*");
            const word = w.replace(/\*/g, "");
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  marginRight: "0.24em",
                  opacity: Math.min(1, p / 0.45),
                  filter: `blur(${Math.max(0, 16 * (1 - p / 0.6))}px)`,
                  translate: `0px ${(1 - p) * 0.35}em`,
                  ...(accent
                    ? {
                        background: BRAND.grad,
                        WebkitBackgroundClip: "text",
                        backgroundClip: "text",
                        color: "transparent",
                        paddingBottom: "0.08em",
                      }
                    : {}),
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Small uppercase-free label pill above headlines (sentence case) */
export const Kicker: React.FC<{ text: string; at: number; out?: number; x?: number; y: number; icon?: React.ReactNode }> = ({
  text,
  at,
  out,
  x = 90,
  y,
  icon,
}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 0.5);
  const o = out !== undefined ? prog(f, out, out + 0.3, LEAVE) : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "14px 26px 14px 18px",
        borderRadius: 60,
        background: "rgba(255,255,255,0.75)",
        border: "1.5px solid rgba(91,33,214,0.15)",
        boxShadow: "0 10px 30px rgba(60,20,150,0.10)",
        fontFamily: HEAD,
        fontWeight: 700,
        fontSize: 38,
        color: BRAND.purple,
        opacity: Math.min(1, p / 0.45) * (1 - o),
        filter: `blur(${Math.max(0, 14 * (1 - p / 0.6)) + o * 10}px)`,
        translate: `0px ${(1 - p) * 16}px`,
      }}
    >
      {icon}
      {text}
    </div>
  );
};
