---
name: living-ui
description: Motion and interactive graphics for React web interfaces. Contains a vetted library stack (Motion, Konva, lottie-web light, gifenc), when to use each, ready helpers (Manim-style easings, interpolate, all/chain/sequence choreography, split and scramble text, deterministic GIF export), UI motion rules (layout animations, gestures, scroll, reduced motion, performance), agent/AI-chat UI guidance and a dependency safety checklist. Use when adding animation, micro-interactions, page or list transitions, scroll effects, animated text, draggable canvas graphics, Lottie playback or GIF export to a React app, when a UI feels static or its motion feels cheap or janky, or when choosing an animation library.
---

# Living UI

Make React interfaces move with purpose: feedback, continuity and attention, never
decoration for its own sake. Shared motion principles (easing, choreography, text,
SVG, restraint) are in [references/motion-core.md](references/motion-core.md) —
read it before designing any motion.

## Stack: which tool for which job

| Job | Use | Notes |
| --- | --- | --- |
| UI animation: enter/exit, hover/tap, layout changes, shared elements, scroll | `motion` (`motion/react`) | Default. Springs, `AnimatePresence`, `layout`/`layoutId`, `useScroll` |
| Interactive 2D canvas: editors, diagrams, drag & drop, many shapes | `konva` + `react-konva` | Canvas scene graph with per-shape events |
| Designer animations (Lottie JSON) | `lottie-web/build/player/lottie_light` | Never the full build: it `eval`s expressions in the JSON |
| Export an animation as GIF | `gifenc` via `assets/record-gif.ts` | Deterministic, global palette |
| Agent / AI chat UI (tool calls, approvals, thinking states) | affectUI components, vendored | See [references/web-stack.md](references/web-stack.md#agent-and-ai-chat-ui) |

Do not add a second general animation library (anime.js, GSAP, Shifty, TweenJS) next
to Motion: one engine, one set of easings, one reduced-motion switch. Details, install
and per-library rules: [references/web-stack.md](references/web-stack.md).

## Workflow

1. **Purpose.** Name what the motion does for the user: confirms an action, shows
   where something came from or went, draws attention to a change, or shows progress.
   No purpose, no motion.
2. **Principles.** Pick easing, duration and choreography from
   [motion-core.md](references/motion-core.md).
3. **Patterns.** Find the matching UI pattern in
   [references/ui-patterns.md](references/ui-patterns.md).
4. **Helpers.** Copy what you need from `assets/` into the project (e.g.
   `src/lib/living-ui/`). They are dependency-free except `motion` and `gifenc`.
5. **Check** against the checklist below, in the browser, with reduced motion on and off.

## Helpers in `assets/`

| File | What it gives you | Borrowed from |
| --- | --- | --- |
| `easing.ts` | `smooth`, `thereAndBack`, `runningStart`, `wiggle`, `lingering`, `squish`; `durations` and `springs` tokens | Manim rate functions |
| `interpolate.ts` | `interpolate(value, inputRange, outputRange, {easing, extrapolate})`, `tweenProps` with per-property easing | Remotion, Shifty |
| `flow.ts` | `all`, `chain`, `sequence(gap)`, `wait`, `loop`, `call` over Motion's `animate()` | Motion Canvas, TweenJS |
| `split-text.tsx` | `<SplitText>` (accessible, grapheme-safe, staggered), `useScrambleText` | anime.js |
| `record-gif.ts` | `recordGif({ draw(ctx, frame) })` frame-by-frame GIF export | Remotion, gifenc |
| `gifenc.d.ts` | Types for `gifenc` | — |

Easings plug straight into Motion: `transition={{ duration: 0.4, ease: smooth() }}`.

## Rules

- **Reduced motion.** Wrap the app in `<MotionConfig reducedMotion="user">`. For
  custom loops and scroll effects, check `useReducedMotion()` and fall back to an
  opacity change or no motion.
- **Interruptible.** Animations must respond to a new input mid-flight (Motion does
  this; avoid chained timeouts that cannot be cancelled).
- **Fast feedback.** Hover/press feedback ≤ 100 ms to start; springs for things the
  finger or cursor moves.
- **Exit as well as enter.** Use `AnimatePresence` so removed items leave, not vanish.
- **Bundle.** For many small animated elements use `LazyMotion` + `m` components;
  load Konva, Lottie and GIF export with dynamic `import()` on the page that needs them.
- **Semantics.** Animated text keeps the full string for screen readers
  (`aria-label` on the container, pieces `aria-hidden`), as `<SplitText>` does.

## Checklist

- [ ] Every animation has a stated purpose (feedback, continuity, attention, progress)
- [ ] Easing and duration come from the tokens; one hero motion per screen
- [ ] Only `transform` / `opacity` / `filter` animate; no layout thrash in DevTools Performance
- [ ] Works with `prefers-reduced-motion: reduce` (emulate it in DevTools / Playwright)
- [ ] Exits animate; interrupted animations do not jump
- [ ] Heavy libraries are lazy-loaded; no console errors
- [ ] Any new dependency passed the safety check in [web-stack.md](references/web-stack.md#adding-a-dependency-safely)
