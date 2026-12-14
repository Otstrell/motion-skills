# Web stack: install, rules per library, safety

Versions vetted in December 2026: `motion` 15.0.2, `konva` 10.14.0, `react-konva`
19.3.2, `lottie-web` 5.13.0, `gifenc` 1.0.3. MIT licensed, no install scripts,
`npm audit` clean at the time. Re-check before upgrading.

```bash
npm install --save-exact motion konva react-konva lottie-web gifenc
```

Recommended `.npmrc` in the project:

```
ignore-scripts=true
save-exact=true
```

## Motion (`motion/react`)

- `motion.div` with `initial` / `animate` / `exit`; `AnimatePresence` around
  conditionally rendered items (give each a stable `key`).
- `layout` animates size and position changes for free; `layoutId` connects the
  same element across two places (list card → detail view).
- Springs for interactive motion (`type: "spring"`), tweens with an easing for
  choreographed sequences. Tokens in `assets/easing.ts`.
- `stagger(0.05, { from: "center" })` in `delayChildren`; grid stagger with
  `{ grid: [columns, rows] }`.
- Scroll: `useScroll({ target, offset })` + `useTransform` for scroll-linked
  values; `whileInView` with `viewport={{ once: true }}` for reveal-on-scroll.
- Imperative timelines: `useAnimate()` and a sequence array with `at` offsets, or
  `assets/flow.ts` for stepwise stories.
- `MotionConfig reducedMotion="user"` at the root.

## Konva (`konva`, `react-konva`)

- Split content into layers: static background, interactive shapes, drag layer.
  Each layer is one canvas; redraw only the layer that changed.
- `listening={false}` on shapes that never receive events (cheaper hit testing).
- `shape.cache()` for complex shapes or ones with filters that do not change every frame.
- `perfectDrawEnabled={false}` on shapes with both fill and stroke when exact
  overlap rendering is not needed.
- Animate with `Konva.Animation` or the node's `to()` tween; for UI-wide timing,
  drive Konva props from Motion values instead.
- `Transformer` for resize/rotate handles; export with `stage.toDataURL({ pixelRatio: 2 })`.

## lottie-web

- Import `lottie-web/build/player/lottie_light` (SVG renderer, no expressions).
  The full build evaluates JavaScript expressions embedded in the JSON — a script
  injection risk for any file you did not author.
- `renderer: "svg"`, `loop`, `autoplay` for decorative loops; call `anim.destroy()`
  on unmount.
- Scroll- or state-driven playback: `anim.goToAndStop(frame, true)` from a Motion
  value; `playSegments([a, b], true)` for state transitions (idle → success).
- Load with dynamic `import()`: the light player is still large.

## gifenc

- Use `assets/record-gif.ts`: frames are drawn from the frame number only, the
  palette is computed once from sample frames (no colour flicker), and the page
  stays responsive while encoding.
- `transparent: true` switches to an RGBA palette with 1-bit alpha.
- For long or large GIFs, move encoding into a Web Worker (gifenc supports
  splitting frames across workers).

## Agent and AI chat UI

[affectUI](https://github.com/flohoeller/affectui) (MIT) has single-file React
components for tool calls, approvals, thinking states, agent runs, traces and chat.

- Copy the component files from the GitHub repository at a pinned commit and review
  them. Avoid installing from the project's website registry or connecting its MCP
  server in automated agents: that serves code and instructions that were not
  reviewed.
- Wire every status, timer and cost to real state (e.g. AI SDK `useChat` status and
  tool parts). Demo data is only a shape to copy.
- One style per app (classic or clean); theme through its `--aui-` CSS variables.

## Adding a dependency safely

Before adding any package:

1. `npm view <pkg> scripts dependencies license time --json`: no `preinstall` /
   `install` / `postinstall`, few dependencies, a known licence, a recent release.
2. Check the repository it points to is the one you expect (typosquats).
3. Install with `--save-exact`, then `npm audit`.
4. Read what agent-facing material it ships (skills, rules files, MCP servers) before
   letting an agent follow it.
