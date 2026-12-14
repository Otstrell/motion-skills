# Timing and sync to voiceover

## Word timestamps

Transcribe the voiceover with word-level timestamps, then anchor beats to words.

whisper.cpp:

```bash
ffmpeg -v error -y -i voice.wav -ac 1 -ar 16000 voice16k.wav
whisper-cli -m ggml-small.bin -f voice16k.wav -l <lang> -ml 1 -ojf -of voice
# voice.json: one segment per token with offsets in ms
```

openai-whisper (Python): `whisper voice.wav --word_timestamps True --output_format json`.

Normalise to `[{ word, start, end }]` in seconds, then use `beats()` from
`assets/motion.js`:

```js
import { beats } from "./motion.js";
const b = beats(words, fps, { lead: 0.15 });
// b.at("price") → { from, to } in frames; starts 0.15 s before the word
```

## Rules of thumb

- Start a visual 0.1–0.2 s **before** its word: the eye should already see it when
  the ear hears it.
- Hold a statement on screen at least as long as it takes to read twice:
  ≈ 0.3 s per word + 0.5 s.
- Cut on a beat (word onset or music accent), not mid-word.
- Transitions between scenes: 0.3–0.5 s; overlap the incoming motion with the
  outgoing one (`sequence` with a negative offset) instead of a gap.
- Music: find beats with `aubio`/`librosa` or by ear, and land hero motions on
  downbeats.

## Choreography in frames

At 30 fps: fast 5 frames, base 8–9, slow 14, scene change 24. Stagger words by 1–2
frames, characters by 0.5–1 frame (round to whole frames per element).

Write a scene as `chain` / `all` / `sequence` (see motion-core.md), then compute
each element's frame window from it; every animated property is then
`interpolate(frame, [start, end], [from, to], easing)`.
