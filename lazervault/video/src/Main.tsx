import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import "./lib/fonts";
import WORDS from "./words.json";
import { Background } from "./components/Background";
import { Captions } from "./components/Captions";
import { Opening } from "./scenes/Opening";
import { Turn } from "./scenes/Turn";
import { Product } from "./scenes/Product";
import { Finale } from "./scenes/Finale";
import { UIStyle } from "./ui/ui";
import { FPS, s } from "./lib/motion";

export const DURATION = s(67.5);

// Music ducking curve: lower under the voice, lift in the pauses and the end card
const words = WORDS as { s: number; e: number }[];
const duck: number[] = (() => {
  const raw = Array.from({ length: DURATION }, (_, i) => {
    const t = i / FPS;
    const talking = words.some((w) => t >= w.s - 0.2 && t <= w.e + 0.25);
    let v = talking ? 0.17 : 0.34;
    if (t > 63.6) v = 0.42;
    if (t < 0.5) v *= t / 0.5;
    return v;
  });
  // smooth (attack/release ~ 0.25 s)
  const out = [...raw];
  for (let i = 1; i < out.length; i++) out[i] = out[i - 1] + (raw[i] - out[i - 1]) * 0.12;
  return out;
})();

// [time, file, volume]
const SFX: [number, string, number][] = [
  [0.02, "swish", 0.45], [1.1, "notif", 0.3], [1.5, "error", 0.28], [2.0, "pop", 0.3], [2.45, "pop", 0.3],
  [3.85, "pop", 0.35], [4.05, "pop", 0.35], [4.25, "pop", 0.35], [4.3, "click", 0.2], [5.95, "error", 0.5],
  [6.95, "whoosh", 0.45], [9.55, "swoosh_low", 0.5],
  [11.35, "pop", 0.25], [11.44, "pop", 0.25], [11.53, "pop", 0.25], [11.62, "pop", 0.25], [11.71, "pop", 0.25], [11.8, "pop", 0.25],
  [12.15, "riser", 0.4], [13.72, "impact", 0.75], [13.8, "shimmer", 0.35],
  [15.0, "swish", 0.28], [15.12, "swish", 0.28], [15.24, "swish", 0.28], [15.45, "swish", 0.35], [15.85, "swoosh_low", 0.4], [16.2, "pop", 0.4], [16.9, "whoosh", 0.3],
  [19.35, "whoosh", 0.5], [19.5, "swoosh_low", 0.45], [21.45, "pop", 0.45], [22.3, "swish", 0.3],
  [23.9, "click", 0.4], [24.0, "swish", 0.28], [24.55, "pop", 0.22], [24.7, "pop", 0.22], [24.85, "pop", 0.22], [25.6, "whoosh", 0.4],
  [26.0, "pop", 0.3], [27.1, "swish", 0.35], [28.15, "swish", 0.35], [29.14, "swish", 0.35], [30.21, "swish", 0.35], [31.41, "swish", 0.35],
  [32.55, "whoosh", 0.38], [33.75, "click", 0.4],
  ...Array.from({ length: 10 }, (_, i) => [33.9 + i * 0.11, "tick", 0.28] as [number, string, number]),
  [35.0, "pop", 0.45], [35.6, "click", 0.4], [35.95, "pop", 0.45], [36.65, "chime", 0.42], [37.55, "whoosh", 0.6],
  ...Array.from({ length: 6 }, (_, i) => [38.25 + i * 0.11, "tick", 0.28] as [number, string, number]),
  [39.0, "swish", 0.3], [39.45, "pop", 0.4], [39.95, "click", 0.4], [40.0, "pop", 0.35],
  [40.25, "tick", 0.32], [40.375, "tick", 0.32], [40.5, "tick", 0.32], [40.625, "tick", 0.32], [40.95, "chime", 0.48],
  [41.5, "swoosh_low", 0.4], [41.9, "notif", 0.38], [43.75, "notif", 0.38], [45.7, "notif", 0.38],
  [47.05, "whoosh", 0.55], [49.3, "whoosh", 0.45], [49.6, "swish", 0.35], [51.7, "swoosh_low", 0.45],
  [52.2, "pop", 0.3], [52.3, "pop", 0.3], [52.4, "pop", 0.3], [52.5, "pop", 0.3],
  [52.95, "swish", 0.22], [53.08, "swish", 0.22], [53.21, "swish", 0.22], [53.34, "swish", 0.22],
  [54.2, "impact", 0.55], [55.4, "pop", 0.4], [56.25, "pop", 0.4], [57.74, "pop", 0.4],
  [58.7, "riser", 0.3], [59.75, "whoosh", 0.35], [60.26, "impact", 0.5], [60.3, "shimmer", 0.5],
  [61.1, "swoosh_low", 0.4], [63.85, "pop", 0.5], [65.7, "shimmer", 0.3],
];

const inRange = (t: number, a: number, b: number) => t >= a && t < b;

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: "#F7F5FF" }}>
      <UIStyle />
      <Background />
      {inRange(t, 0, 13.9) ? <Opening /> : null}
      {inRange(t, 13.4, 20.05) ? <Turn /> : null}
      {inRange(t, 19.4, 41.85) ? <Product /> : null}
      {inRange(t, 41.6, 67.6) ? <Finale /> : null}
      <Captions hidden={[[13.7, 15.0], [54.1, 67.6]]} />

      <Audio src={staticFile("vo.mp3")} />
      <Audio src={staticFile("music.wav")} volume={(fr) => duck[Math.min(duck.length - 1, fr)]} />
      {SFX.map(([at, file, vol], i) => (
        <Sequence key={i} from={s(at)} durationInFrames={s(2)} layout="none">
          <Audio src={staticFile(`sfx/${file}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
