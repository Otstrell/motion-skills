/**
 * Choreography as code, after Motion Canvas's flow helpers (all / chain /
 * sequence / loop) and TweenJS's .to().wait().call() chains.
 *
 * A step is a function that starts an animation and returns something
 * awaitable — motion's `animate()` controls are thenable, so
 * `() => animate(el, { opacity: 1 })` is a step.
 *
 * Use these for multi-step stories (onboarding, "agent is working" sequences,
 * explainers). For a fixed timeline with overlaps, prefer motion's sequence
 * array with `at` (see references/choreography.md).
 */
export type Step = () => PromiseLike<unknown> | void;

/** Run steps at the same time; resolve when all are done. */
export const all = (...steps: Step[]): Step => () => Promise.all(steps.map((s) => s()));

/** Run steps one after another. */
export const chain = (...steps: Step[]): Step => async () => {
  for (const s of steps) await s();
};

/** Start steps `gap` seconds apart (overlapping), resolve when the last ends. Manim's lag_ratio. */
export const sequence = (gap: number, ...steps: Step[]): Step => () =>
  Promise.all(steps.map(async (s, i) => { await wait(gap * i)(); await s(); }));

/** Pause, in seconds. */
export const wait = (seconds: number): Step => () => new Promise((r) => setTimeout(r, seconds * 1000));

/** Repeat a step `times` times (Infinity until `signal` aborts). */
export const loop = (step: Step, times = Infinity, signal?: AbortSignal): Step => async () => {
  for (let i = 0; i < times && !signal?.aborted; i++) await step();
};

/** Run a side effect in the middle of a chain (TweenJS .call()). */
export const call = (fn: () => void): Step => () => fn();
