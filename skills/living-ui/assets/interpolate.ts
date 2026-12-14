import type { Ease } from "./easing";

/**
 * Pure mapping from an input range to an output range.
 *
 * The idea comes from Remotion's interpolate() and Shifty's interpolate():
 * an animation is a function of a number (frame, time, scroll progress), not a
 * side effect of a running clock. Same input → same picture, so it can be
 * scrubbed, rendered frame by frame (see record-gif.ts) and tested.
 */
export type Extrapolate = "clamp" | "extend" | "identity";

export function interpolate(
  input: number,
  inputRange: readonly number[],
  outputRange: readonly number[],
  opts: { easing?: Ease; extrapolateLeft?: Extrapolate; extrapolateRight?: Extrapolate } = {},
): number {
  if (inputRange.length !== outputRange.length || inputRange.length < 2) {
    throw new Error("interpolate: ranges must have the same length (>= 2)");
  }
  const { easing = (t) => t, extrapolateLeft = "clamp", extrapolateRight = "clamp" } = opts;
  const last = inputRange.length - 1;

  if (input < inputRange[0]) {
    if (extrapolateLeft === "clamp") return outputRange[0];
    if (extrapolateLeft === "identity") return input;
  }
  if (input > inputRange[last]) {
    if (extrapolateRight === "clamp") return outputRange[last];
    if (extrapolateRight === "identity") return input;
  }

  let i = 1;
  while (i < last && input > inputRange[i]) i++;
  const [a, b] = [inputRange[i - 1], inputRange[i]];
  const t = b === a ? 0 : (input - a) / (b - a);
  return outputRange[i - 1] + (outputRange[i] - outputRange[i - 1]) * easing(t);
}

/**
 * Different easing per property, driven by one progress value
 * (Shifty's per-property easing).
 */
export function tweenProps<K extends string>(
  progress: number,
  from: Record<K, number>,
  to: Record<K, number>,
  easing: Partial<Record<K, Ease>> = {},
): Record<K, number> {
  const out = {} as Record<K, number>;
  for (const k in from) out[k] = interpolate(progress, [0, 1], [from[k], to[k]], { easing: easing[k] });
  return out;
}
