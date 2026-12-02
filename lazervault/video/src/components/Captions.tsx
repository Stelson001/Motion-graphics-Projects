import React from "react";
import { useCurrentFrame } from "remotion";
import WORDS from "../words.json";
import { HEAD } from "../lib/fonts";
import { ARRIVE, BRAND, FPS, LEAVE, prog } from "../lib/motion";

type W = { w: string; s: number; e: number };
const words = WORDS as W[];

// Build caption pages: max 4 words, break on punctuation or pauses
const pages: { words: W[]; s: number; e: number }[] = [];
{
  let cur: W[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    const punct = /[,.?!:]$/.test(w.w);
    const gap = next ? next.s - w.e : 9;
    if (cur.length >= 4 || punct || gap > 0.25 || !next) {
      pages.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e });
      cur = [];
    }
  });
  // hold each page until the next one starts (max +0.5 s)
  pages.forEach((p, i) => {
    const nx = pages[i + 1];
    p.e = nx ? Math.min(nx.s, p.e + 0.5) : p.e + 0.8;
  });
}

export const Captions: React.FC<{ y?: number; hidden?: [number, number][] }> = ({ y = 1640, hidden = [] }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const page = pages.find((p) => t >= p.s - 0.12 && t < p.e);
  if (!page) return null;
  if (hidden.some(([a, b]) => t >= a && t < b)) return null;
  const pin = prog(f, page.s - 0.12, page.s + 0.25, ARRIVE);
  const pout = prog(f, page.e - 0.15, page.e, LEAVE);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        display: "flex",
        justifyContent: "center",
        opacity: Math.min(1, pin / 0.5) * (1 - pout),
        scale: String(0.92 + 0.08 * pin),
        filter: `blur(${(1 - pin) * 8 + pout * 6}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          gap: 6,
          padding: "14px 18px",
          borderRadius: 28,
          background: "rgba(255,255,255,0.86)",
          border: "1.5px solid rgba(91,33,214,0.10)",
          boxShadow: "0 18px 40px rgba(50,20,120,0.14)",
          backdropFilter: "blur(12px)",
          fontFamily: HEAD,
          fontWeight: 800,
          fontSize: 50,
          letterSpacing: "-0.02em",
          maxWidth: 940,
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {page.words.map((w, i) => {
          const active = t >= w.s - 0.05 && t < (page.words[i + 1]?.s ?? page.e);
          const said = t >= w.s - 0.05;
          const hp = prog(f, w.s - 0.05, w.s + 0.12, ARRIVE);
          return (
            <span
              key={i}
              style={{
                padding: "2px 12px 6px",
                borderRadius: 16,
                background: active ? `rgba(91,33,214,${0.12 * hp + 0.0})` : "transparent",
                color: active ? BRAND.purple : said ? BRAND.ink : "rgba(20,16,42,0.35)",
                scale: active ? String(1 + 0.04 * hp) : "1",
                display: "inline-block",
              }}
            >
              {w.w.replace(/[,:]$/, "")}
            </span>
          );
        })}
      </div>
    </div>
  );
};
