# Motion core: principles shared by web and video

<!-- Source of truth: shared/motion-core.md. Copied into each skill by scripts/sync-core.sh. Edit there, not here. -->

Distilled from Manim, Motion Canvas, Remotion, anime.js, Motion, Shifty, TweenJS,
two.js and Lottie. Engine-agnostic: applies to a React UI and to a rendered video.

## 1. Easing with a meaning (Manim rate functions, Shifty)

Pick the curve by what the motion should say. All take t ∈ [0, 1]:

```js
const sig = (x) => 1 / (1 + Math.exp(-x));
const smooth = (k = 10) => (t) => { const e = sig(-k / 2); return Math.min(Math.max((sig(k * (t - 0.5)) - e) / (1 - 2 * e), 0), 1); };
const thereAndBack = (k = 10) => { const s = smooth(k); return (t) => s(t < 0.5 ? 2 * t : 2 * (1 - t)); };
const wiggle = (n = 2) => (t) => thereAndBack()(t) * Math.sin(n * Math.PI * t);
const lingering = (t) => smooth()(Math.min(t / 0.8, 1));
const runningStart = (pull = -0.5) => (t) => { const p = [0, 0, pull, pull, 1, 1, 1]; let o = 0, c = 1; for (let k = 0; k <= 6; k++) { o += c * (1 - t) ** (6 - k) * t ** k * p[k]; c = c * (6 - k) / (k + 1); } return o; };
```

| Curve | Use it for |
| --- | --- |
| `smooth` | Default for entering, leaving, moving. Calmer than ease-in-out |
| `thereAndBack` | Pulse, "look here", a highlight that returns |
| `wiggle` | "No", an error, a wrong value |
| `runningStart` | Anticipation: pull back, then go. Titles, calls to action |
| `lingering` | Arrive at 80% of the beat and hold, so the eye settles |
| Spring, low damping | One playful bounce on a sticker or badge. Max one per scene/screen |

Different properties may use different curves on the same beat (Shifty):
position `smooth`, scale `runningStart`, opacity linear.

## 2. Pure mapping (Remotion, Shifty)

An animated value is a function of a number — time, frame or scroll progress — not
a side effect of a running clock. Same input, same picture: scrubbable, testable,
renderable frame by frame.

```js
function interpolate(x, [a, b], [from, to], ease = (t) => t, clamp = true) {
  let t = (x - a) / (b - a);
  if (clamp) t = Math.min(Math.max(t, 0), 1);
  return from + (to - from) * ease(t);
}
```

## 3. Choreography: all / chain / sequence (Motion Canvas, TweenJS, Manim)

A scene is a small program, not a pile of delays:

- `all(a, b)`: together (title and its underline).
- `chain(a, b, c)`: one after another (problem → pain → solution).
- `sequence(gap, ...items)`: each starts `gap` after the previous, overlapping.
  Manim's `lag_ratio`: a gap of 0.1–0.2 of an item's duration reads as one gesture,
  0.5 and more as separate events.
- Position steps relative to each other (anime.js timeline, Motion `at`: `"<"` with
  the previous, `"+0.2"` after it, `"-0.1"` overlapping), so changing one beat does
  not mean renumbering the rest.

## 4. Stagger (anime.js, Motion)

- From `first` for lists, from `center` or `edges` for rows and logo walls, grid
  stagger (`[columns, rows]`, delay = distance from the origin) for tiles.
- Ease the stagger itself, so a group reads as one wave.
- 30–60 ms per word, 15–30 ms per character, 60–120 ms per card.

## 5. Text (anime.js splitText / scrambleText, Manim Write / Transform)

- Split by word for sentences, by character only for titles of three words or
  fewer. Split by grapheme (`Intl.Segmenter`), so emoji and combining marks never
  break.
- Word reveal: opacity 0→1, `translateY(0.4em)`→0, `blur(4px)`→0, staggered.
- Scramble (random glyphs resolving into text): numbers, codes, statuses only.
- Transform, don't cut (Manim `TransformMatchingTex`): when a word or number changes,
  keep the shared characters in place and animate only the difference.
- Highlight a keyword with an underline drawn by `stroke-dashoffset`, or a marker
  scaling `scaleX(0→1)` behind the word.

## 6. SVG and shapes (anime.js svg, Manim Create, two.js)

- Line drawing: `stroke-dasharray` = path length, animate `stroke-dashoffset` from the
  length to 0 (Manim `Create`), then fade the fill in (`DrawBorderThenFill`).
- Morph only between shapes with the same number of points; otherwise cross-fade
  with a scale.
- Motion along a path: `getPointAtLength(progress × total)` for position, the tangent
  angle for rotation.

## 7. Restraint (Motion, affectUI)

- Animate `transform` and `opacity` (`filter` sparingly). Animating width, top or
  margin costs layout and jitters.
- One hero motion per scene or screen; everything else supports it.
- Every moving thing means something real: a counter counts to the real number, a
  progress bar follows the real step, a status animates when the status changes.
- Durations: fast 150–180 ms, base 250–300 ms, slow 450 ms, scene change 800 ms.
