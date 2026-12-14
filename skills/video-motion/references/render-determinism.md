# Render determinism

Code-rendered video works by seeking: the renderer sets the composition to frame N,
waits, and captures. Frames may be rendered out of order, in parallel browser tabs,
or twice. Anything driven by the wall clock breaks.

## Rules

- **Drive everything from the frame.** Compute each value with
  `interpolate(frame, ...)` or from the engine's seekable timeline. No `setTimeout`,
  `setInterval`, free-running `requestAnimationFrame`, `Date.now()` or
  `performance.now()`.
- **No CSS transitions or CSS animations** unless your engine explicitly seeks them
  (some engines pause and seek CSS/WAAPI animations; check before relying on it).
  Hover and class-change transitions never belong in a composition.
- **Seeded random.** `Math.random()` gives a different picture per render. Use
  `seededRandom(seed)` from `assets/motion.js` and derive per-element seeds from an
  index, so particles and scrambles are the same every time.
- **Seek embedded media.** `<video>`: set `currentTime = frame / fps` and wait for
  `seeked`. Lottie: `goToAndStop((frame / fps) * lottieFps, true)` with the light
  player. GIF: avoid; convert to a video or a sprite sheet.
- **Load before frame 0.** Preload fonts (`document.fonts.ready`), images
  (`img.decode()`), and data. A missing font renders the fallback on the first frames.
- **No layout-dependent animation.** Measuring the DOM on every frame is slow and can
  vary between renders; measure once at setup.
- **Fixed size.** Lay out for the exact output size (e.g. 1080×1920), not the
  viewport of whatever browser renders it.

## Debugging a render that differs from the preview

1. Render the same composition twice.
2. Grab the same frame from both:
   `ffmpeg -ss 00:00:03.000 -i a.mp4 -frames:v 1 a.png` (and `b.png`).
3. Compare (`magick compare -metric AE a.png b.png diff.png`, or by eye). Any
   difference means a time- or random-dependent value.
4. Usual suspects, in order: CSS transition, `Math.random`, a video not seeked, a
   font loading late, a `setTimeout` in a component.

## Lottie in a composition

- `lottie-web/build/player/lottie_light`, `renderer: "svg"`, `autoplay: false`.
- On each frame: `anim.goToAndStop(lottieFrame, true)`.
- The full player evaluates expressions embedded in the JSON as JavaScript; use it
  only for files you authored.
