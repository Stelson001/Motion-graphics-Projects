// Pure functions of time over cues.json, for films drawn with renderAt(t). usage: const M = music(cues)
export function music(c) {
  const last = (L, t) => { let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; L[m] <= t + 1e-6 ? a = m + 1 : b = m; } return a - 1; };
  const pulseOf = L => (t, decay = 6) => { const i = last(L, t); return i < 0 ? 0 : Math.exp(-(t - L[i]) * decay); };
  const hitTimes = {};
  return {
    beat: t => last(c.beats, t),                                             // beat number, -1 before the first
    phase: t => { const i = last(c.beats, t), a = c.beats[i], b = c.beats[i + 1]; return i < 0 ? 0 : b ? (t - a) / (b - a) : 0; },   // 0 to 1 within the beat
    pulse: pulseOf(c.beats), bar: pulseOf(c.downbeats_guess),                // 1 on the beat or bar, then falls away
    hit: (t, band, min = .3, decay = 8) => { const k = band + min, L = hitTimes[k] ??= c.hits.filter(h => (!band || h.band === band) && h.strength >= min).map(h => h.t); return pulseOf(L)(t, decay); },
    level: (t, name = "loud") => { const L = c.curves[name], x = Math.min(L.length - 1, Math.max(0, t * c.fps)), i = Math.floor(x); return L[i] + ((L[i + 1] ?? L[i]) - L[i]) * (x - i); },
    section: t => last(c.sections, t),
  };
}
