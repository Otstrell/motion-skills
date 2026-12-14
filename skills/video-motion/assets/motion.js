// Frame-based motion helpers for code-rendered video. No dependencies.
// Easings ported from Manim's rate_functions.py (MIT, ManimCommunity).

/** Map `x` from inputRange to outputRange (piecewise), with easing and clamping. */
export function interpolate(x, inputRange, outputRange, ease = (t) => t, clamp = true) {
  const last = inputRange.length - 1;
  if (clamp) {
    if (x <= inputRange[0]) return outputRange[0];
    if (x >= inputRange[last]) return outputRange[last];
  }
  let i = 1;
  while (i < last && x > inputRange[i]) i++;
  const a = inputRange[i - 1], b = inputRange[i];
  const t = b === a ? 0 : (x - a) / (b - a);
  return outputRange[i - 1] + (outputRange[i] - outputRange[i - 1]) * ease(t);
}

const sig = (x) => 1 / (1 + Math.exp(-x));

export const smooth = (k = 10) => (t) => {
  const e = sig(-k / 2);
  return Math.min(Math.max((sig(k * (t - 0.5)) - e) / (1 - 2 * e), 0), 1);
};
export const thereAndBack = (k = 10) => {
  const s = smooth(k);
  return (t) => s(t < 0.5 ? 2 * t : 2 * (1 - t));
};
export const wiggle = (n = 2) => (t) => thereAndBack()(t) * Math.sin(n * Math.PI * t);
export const lingering = (t) => smooth()(Math.min(t / 0.8, 1));
export const runningStart = (pull = -0.5) => (t) => {
  const p = [0, 0, pull, pull, 1, 1, 1];
  let o = 0, c = 1;
  for (let k = 0; k <= 6; k++) {
    o += c * (1 - t) ** (6 - k) * t ** k * p[k];
    c = (c * (6 - k)) / (k + 1);
  }
  return o;
};

/** Deterministic random in [0, 1) (mulberry32). Same seed, same sequence. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const toFrames = (seconds, fps) => Math.round(seconds * fps);
export const toSeconds = (frames, fps) => frames / fps;

/**
 * Turn word timestamps [{ word, start, end }] (seconds) into frame windows.
 * `lead`: start visuals this many seconds before the word is heard.
 * b.at("word", occurrence = 0) → { from, to } in frames, or undefined.
 */
export function beats(words, fps, { lead = 0.15 } = {}) {
  const norm = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  const list = words.map((w) => ({
    word: norm(w.word),
    from: Math.max(0, toFrames(w.start - lead, fps)),
    to: toFrames(w.end, fps),
  }));
  return {
    list,
    at(word, occurrence = 0) {
      return list.filter((w) => w.word === norm(word))[occurrence];
    },
  };
}
