import { GIFEncoder, quantize, applyPalette } from "gifenc";

/**
 * Deterministic frame-by-frame rendering to GIF.
 *
 * The Remotion / Manim / Motion Canvas model: a frame is a pure function of
 * its number, so export never depends on how fast the machine is, and every
 * frame is exact. Draw with `interpolate(frame, ...)`, not with timers.
 *
 * gifenc tips applied: one global palette from a sample of frames (stable
 * colors, no flicker, smaller file), and yielding to the UI between frames.
 */
export async function recordGif({
  width,
  height,
  fps = 30,
  durationInFrames,
  draw,
  maxColors = 256,
  paletteSampleFrames = 6,
  transparent = false,
  onProgress,
}: {
  width: number;
  height: number;
  fps?: number;
  durationInFrames: number;
  /** Draw frame `frame` onto ctx. Must depend on `frame` only. */
  draw: (ctx: CanvasRenderingContext2D, frame: number, fps: number) => void;
  maxColors?: number;
  paletteSampleFrames?: number;
  transparent?: boolean;
  onProgress?: (done: number, total: number) => void;
}): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const format = transparent ? "rgba4444" : "rgb565";

  const render = (f: number) => {
    ctx.clearRect(0, 0, width, height);
    draw(ctx, f, fps);
    return ctx.getImageData(0, 0, width, height).data;
  };

  // Global palette from evenly spaced sample frames.
  const step = Math.max(1, Math.floor(durationInFrames / paletteSampleFrames));
  const samples: Uint8ClampedArray[] = [];
  for (let f = 0; f < durationInFrames; f += step) samples.push(render(f));
  const joined = new Uint8ClampedArray(samples.reduce((n, s) => n + s.length, 0));
  samples.reduce((o, s) => (joined.set(s, o), o + s.length), 0);
  const palette = quantize(joined, maxColors, { format, oneBitAlpha: transparent });

  const gif = GIFEncoder();
  const delay = Math.round(1000 / fps);
  for (let f = 0; f < durationInFrames; f++) {
    const index = applyPalette(render(f), palette, format);
    gif.writeFrame(index, width, height, { palette: f === 0 ? palette : undefined, delay, transparent });
    onProgress?.(f + 1, durationInFrames);
    if (f % 5 === 4) await new Promise((r) => setTimeout(r)); // keep the page responsive
  }
  gif.finish();
  return new Blob([gif.bytes()], { type: "image/gif" });
}
