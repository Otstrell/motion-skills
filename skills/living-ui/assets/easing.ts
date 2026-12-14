/**
 * Rate functions (easings) for `motion`'s `ease` option and for `interpolate()`.
 * Every function maps t ∈ [0, 1] to progress.
 *
 * Ported from Manim's rate_functions.py (MIT, ManimCommunity) — curves made for
 * explaining things: they start and land softly, overshoot on purpose, or go
 * there and back in one animation.
 */
export type Ease = (t: number) => number;

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

/** Soft start and soft landing. Manim's default; calmer than ease-in-out. */
export const smooth = (inflection = 10): Ease => (t) => {
  const err = sigmoid(-inflection / 2);
  return Math.min(Math.max((sigmoid(inflection * (t - 0.5)) - err) / (1 - 2 * err), 0), 1);
};

/** Goes to the target and back in one run: pulses, nudges, "look here". */
export const thereAndBack = (inflection = 10): Ease => {
  const s = smooth(inflection);
  return (t) => s(t < 0.5 ? 2 * t : 2 * (1 - t));
};

/** Like thereAndBack, but holds at the target for `pause` of the time. */
export const thereAndBackWithPause = (pause = 1 / 3): Ease => {
  const s = smooth();
  const a = 1 / pause;
  return (t) => (t < 0.5 - pause / 2 ? s(a * t) : t < 0.5 + pause / 2 ? 1 : s(a - a * t));
};

/** Pulls back first, then runs to the target (anticipation). */
export const runningStart = (pullFactor = -0.5): Ease => (t) => {
  // Bezier with control points [0, 0, pullFactor, pullFactor, 1, 1, 1]
  const p = [0, 0, pullFactor, pullFactor, 1, 1, 1];
  const n = p.length - 1;
  let out = 0;
  for (let k = 0; k <= n; k++) out += binom(n, k) * (1 - t) ** (n - k) * t ** k * p[k];
  return out;
};

/** Stops short of the target: a hint, not a commitment. */
export const notQuiteThere = (ease: Ease = smooth(), proportion = 0.7): Ease => (t) => proportion * ease(t);

/** Shake around the start: errors, "no", attention without moving. */
export const wiggle = (wiggles = 2): Ease => (t) => thereAndBack()(t) * Math.sin(wiggles * Math.PI * t);

/** Arrives at 80% of the time and stays: lets the eye settle before the next beat. */
export const lingering: Ease = (t) => smooth()(Math.min(t / 0.8, 1));

/** Squeezes an ease into a window [a, b] of the timeline (Manim's squish_rate_func). */
export const squish = (ease: Ease, a = 0.4, b = 0.6): Ease => (t) =>
  a === b ? (t < a ? ease(0) : ease(1)) : t < a ? ease(0) : t > b ? ease(1) : ease((t - a) / (b - a));

function binom(n: number, k: number) {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
}

/**
 * Motion tokens: one place for durations and springs, so the whole UI moves with
 * one character. Durations in seconds (motion's unit).
 */
export const durations = { instant: 0.1, fast: 0.18, base: 0.28, slow: 0.45, scene: 0.8 } as const;

export const springs = {
  /** Buttons, toggles, small things: quick, no wobble. */
  snappy: { type: "spring", stiffness: 500, damping: 35 },
  /** Cards, panels, layout changes. */
  gentle: { type: "spring", stiffness: 260, damping: 30 },
  /** Playful accents: one visible bounce. */
  bouncy: { type: "spring", stiffness: 300, damping: 14 },
} as const;
