import { useEffect, useMemo, useState, type ElementType } from "react";
import { motion, stagger, useReducedMotion, type Variants } from "motion/react";

/**
 * Text that arrives piece by piece — anime.js splitText + stagger, done with motion.
 * Screen readers get the whole string once (aria-label); the pieces are aria-hidden.
 * Splits by grapheme so emoji and accents never break.
 */
export function SplitText({
  text,
  by = "word",
  as = "span",
  gap = 0.04,
  from = "first",
  className,
}: {
  text: string;
  by?: "char" | "word";
  as?: ElementType;
  gap?: number;
  from?: "first" | "last" | "center" | "edges" | "random";
  className?: string;
}) {
  const reduce = useReducedMotion();
  // Create the motion component once per tag, not on every render (would remount).
  const Tag = useMemo(() => motion.create(as), [as]);
  const parts =
    by === "word"
      ? text.split(/(\s+)/)
      : Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), (s) => s.segment);

  const container: Variants = { show: { transition: { delayChildren: stagger(gap, { from }) } } };
  const piece: Variants = reduce
    ? { hidden: { opacity: 0 }, show: { opacity: 1 } }
    : {
        hidden: { opacity: 0, y: "0.4em", filter: "blur(4px)" },
        show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { type: "spring", stiffness: 300, damping: 30 } },
      };

  return (
    <Tag className={className} aria-label={text} initial="hidden" animate="show" variants={container}>
      {parts.map((p, i) =>
        /^\s+$/.test(p) ? (
          p
        ) : (
          <motion.span key={i} aria-hidden variants={piece} style={{ display: "inline-block", whiteSpace: "pre" }}>
            {p}
          </motion.span>
        ),
      )}
    </Tag>
  );
}

/**
 * Text that resolves out of random characters (anime.js scrambleText).
 * For short labels: status changes, codes, numbers. Respects reduced motion.
 */
export function useScrambleText(target: string, { duration = 0.6, chars = "▪▫░▒▓<>/\\|_-=+*#%" } = {}) {
  const reduce = useReducedMotion();
  const [out, setOut] = useState(target);
  useEffect(() => {
    if (reduce) return setOut(target);
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / (duration * 1000), 1);
      const settled = Math.floor(p * target.length);
      setOut(
        target.slice(0, settled) +
          Array.from(target.slice(settled), (c) => (c === " " ? c : chars[(Math.random() * chars.length) | 0])).join(""),
      );
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, chars, reduce]);
  return out;
}
