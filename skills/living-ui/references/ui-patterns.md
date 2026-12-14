# UI motion patterns

Each pattern: when, how (Motion unless stated), and the timing that works.

## Feedback

- **Button press.** `whileTap={{ scale: 0.97 }}`, `whileHover={{ y: -1 }}`, spring
  `snappy`. Loading: keep the button size, swap the label for a spinner with a
  cross-fade.
- **Toggle / switch.** Thumb moves with `layout` + spring `snappy`; track colour
  transitions 150 ms.
- **Error.** Field shakes with `wiggle(3)` over 350 ms, x ±6 px, plus the message
  sliding in. Never shake on every keystroke.
- **Success.** Check mark drawn with `pathLength` 0→1 (300 ms, `smooth`), then a
  single `thereAndBack` scale pulse on the container.

## Continuity

- **List add/remove.** `AnimatePresence` + `layout` on items: new items fade and
  slide in 8 px, removed items collapse height and fade; siblings slide into place.
- **Reorder.** `Reorder.Group` / `Reorder.Item`, or `layout` on keyed items.
- **Card → detail.** Same `layoutId` on the card and the detail container; content
  inside fades in after the container lands (`delay` ≈ 0.1 s).
- **Tabs.** Active indicator with `layoutId="tab-indicator"`; tab content cross-fades
  with a small x offset in the direction of travel.
- **Route change.** Old page fades out fast (150 ms), new page fades and rises 8 px
  (250 ms). Do not animate both fully at once.

## Attention

- **New data / changed value.** Number ticks to the new value (`animate(from, to,
  { onUpdate })`), or `useScrambleText` for codes and statuses; background flashes
  once with `thereAndBack`.
- **Notification.** Slides in from the edge with a spring `gentle`, stacks with
  `layout`; auto-dismiss pauses on hover.
- **Empty state / onboarding.** Illustrations draw in with SVG line drawing; steps
  revealed with `chain` / `sequence` from `flow.ts`.

## Progress

- **Determinate.** Bar width via `scaleX` with `transformOrigin: left`, following
  the real value; never fake progress.
- **Indeterminate.** Shimmer (gradient `backgroundPosition` loop) or a three-dot
  `sequence`; switch to determinate as soon as a value is known.
- **Agent working.** Step list where each step enters as it starts, shows a live
  timer, and settles with a check or error; the whole run collapses to one line when
  done.

## Scroll

- **Reveal on scroll.** `whileInView`, `viewport={{ once: true, amount: 0.3 }}`,
  rise 16 px + fade, stagger children 60 ms.
- **Scroll-linked.** `useScroll({ target, offset: ["start end", "end start"] })`
  → `useTransform` for parallax (≤ 10% of the travel), progress bars, Lottie frames.
- **Sticky storytelling.** A sticky stage whose content is driven by
  `scrollYProgress` mapped with `interpolate` per section.

## Text

- **Headline.** `<SplitText by="word" gap={0.05} />` once on load; never on every
  re-render.
- **Streaming AI answer.** Fade each new chunk in (opacity only, 120 ms); no
  per-character animation on long text.

## Canvas (Konva)

- **Draggable objects.** `draggable` shapes; on drag end, settle with a short Konva
  tween or a Motion spring to a snapped position.
- **Diagrams.** Draw edges with dash offset; animate node entry with `sequence`.
