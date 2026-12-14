# motion-skills

Two agent skills (for Claude Code and other agents that read `SKILL.md`) for
making things move with purpose: one for **web interfaces**, one for
**code-rendered video**. Both are distilled from studying 14 open-source animation
projects — Motion, anime.js, Remotion, Lottie, Manim, Motion Canvas, Konva, two.js,
gifenc, Shifty, Lume, TweenJS and affectUI — and keep the best ideas of each in a
form an agent can apply.

| Skill | What it contains | Use it for |
| --- | --- | --- |
| [`living-ui`](skills/living-ui/SKILL.md) | A vetted React stack (Motion, Konva, lottie-web light, gifenc) with rules for each library; ready TypeScript helpers: Manim-style easings and motion tokens, `interpolate` with per-property easing, `all` / `chain` / `sequence` choreography, accessible split and scramble text, deterministic GIF export; UI motion patterns (feedback, continuity, attention, progress, scroll, canvas); guidance for agent / AI-chat UI; a dependency safety checklist | Adding animation and micro-interactions to a React app, list and page transitions, scroll effects, animated text, draggable canvas graphics, Lottie playback, GIF export, choosing an animation library, fixing motion that feels cheap or janky |
| [`video-motion`](skills/video-motion/SKILL.md) | Frame-determinism rules for HTML/React compositions rendered frame by frame (HyperFrames, Remotion, Playwright + ffmpeg); a dependency-free JS helper (`interpolate`, easings, seeded random, word-timestamp `beats`); syncing beats to voiceover with whisper; vertical 9:16 layout and safe areas; ffmpeg finishing: loudness, ducking, muxing, phone export, captions, GIF previews | Planning and animating scenes for short-form, ad or explainer videos, syncing visuals to a voiceover, fixing renders that flicker or differ from the preview, finishing and exporting the video |

Both skills share one set of principles —
[`shared/motion-core.md`](shared/motion-core.md): easing with a meaning,
choreography, stagger, text, SVG and restraint. Each skill ships its own copy in
`references/motion-core.md`, so either folder works on its own.

## Install

Copy a skill folder into your agent's skills directory.

Claude Code, for all projects:

```bash
git clone https://github.com/Otstrell/motion-skills
cp -r motion-skills/skills/living-ui ~/.claude/skills/
cp -r motion-skills/skills/video-motion ~/.claude/skills/
```

Or per project: copy into `.claude/skills/` in the repository.

## Layout

```
shared/motion-core.md          shared principles (source of truth)
scripts/sync-core.sh           copies it into every skill
skills/living-ui/              web: SKILL.md, references/, assets/*.ts(x)
skills/video-motion/           video: SKILL.md, references/, assets/motion.js
```

## Contributing

Edit `shared/motion-core.md`, run `scripts/sync-core.sh`, commit both. Keep
skill-specific advice in the skill's own `references/`.

## License

MIT, see [LICENSE](LICENSE). Third-party ideas and ports are credited in
[NOTICE.md](NOTICE.md).
