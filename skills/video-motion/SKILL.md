---
name: video-motion
description: Motion design for code-rendered videos (HTML/React compositions rendered frame by frame, e.g. HyperFrames, Remotion, Playwright + ffmpeg). Contains frame-determinism rules, Manim-style easings and a pure interpolate, all/chain/sequence choreography timed to voiceover word timestamps, text, SVG and Lottie techniques for video, vertical-video layout, and ffmpeg finishing (audio mux, loudness, phone export, captions via whisper, GIF previews). Use when planning or animating scenes for a short-form or explainer video, when a render differs from the preview or flickers, when syncing visuals to a voiceover, or when finishing and exporting a rendered video.
---

# Video motion

Animate scenes for videos that are rendered from code. The renderer seeks to a
frame and takes a screenshot, so everything you build must be a function of the
frame number. Shared motion principles (easing, choreography, text, SVG,
restraint) are in [references/motion-core.md](references/motion-core.md) — read it
when planning motion.

## Workflow

1. **Beats.** Write the scene as beats tied to the script: one idea per beat, one
   hero motion per beat. Get word timestamps from the voiceover (whisper) and anchor
   each beat to the word it illustrates — see
   [references/timing-and-sync.md](references/timing-and-sync.md).
2. **Motion.** Pick easing, choreography and text/SVG techniques from
   [motion-core.md](references/motion-core.md).
3. **Build deterministic.** Follow
   [references/render-determinism.md](references/render-determinism.md): no
   timers, seeded random, media seeked, fonts loaded before frame 0.
4. **Render, then finish** with ffmpeg:
   [references/finishing-ffmpeg.md](references/finishing-ffmpeg.md).
5. **Check** with the checklist below.

## Helpers in `assets/`

- `motion.js`: `interpolate`, the easings (`smooth`, `thereAndBack`,
  `runningStart`, `wiggle`, `lingering`), `seededRandom`, frame/second conversion
  and a `beats` helper that turns word timestamps into frame ranges. Plain ES
  module, no dependencies; works in any HTML composition.

## Vertical video (9:16) layout

- Canvas 1080×1920. Keep text and key visuals inside a safe area: about 250 px from
  the bottom and 150 px from the top are covered by platform UI; 60 px on the sides.
- Text large: body ≥ 48 px, headlines 96–140 px; ≤ 7 words on screen at once.
- First second decides retention: motion and the hook text on frame 0, not after a
  fade-in from black.

## Checklist

- [ ] Every beat is anchored to a word or a musical accent, not a guessed second
- [ ] Rendered twice, a sampled frame is identical (no time dependence)
- [ ] No text in the platform safe-area margins
- [ ] One hero motion per beat; only `transform` / `opacity` / `filter` animate
- [ ] Loudness about −14 LUFS integrated, true peak ≤ −1 dBTP
- [ ] Phone export plays on a phone: H.264, yuv420p, `+faststart`
- [ ] Captions match the audio (check the whisper transcript for misheard words)
