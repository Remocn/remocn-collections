import { Easing, interpolate, random } from "remotion";

/**
 * The motion grammar for this cut. The rule the whole video obeys: two
 * properties of the SAME element never share a curve or a length. Opacity
 * rides a short quad ramp, transform rides a long exponential or a damped
 * spring roughly 3× that length — which is the difference between "a slide
 * faded in" and "something arrived".
 */

export const CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/**
 * The expensive curve — ~80% of the distance is covered in the first ~20% of
 * the time, the rest is settling. Reads far more deliberate than a cubic.
 */
export const EXPO = Easing.bezier(0.16, 1, 0.3, 1);

/** the short opacity ramp — deliberately NOT the transform's curve */
export const FADE = Easing.out(Easing.quad);

/** transform settle, damped — a real spring expressed as an easing */
export const SETTLE = Easing.spring({ damping: 18, stiffness: 120, mass: 1 });
/** looser damping for follow-through children so they trail the parent */
export const SETTLE_SOFT = Easing.spring({ damping: 26, stiffness: 90, mass: 1 });
/** the one place a touch of overshoot is allowed: a single mark landing */
export const SETTLE_MARK = Easing.spring({ damping: 13, stiffness: 140, mass: 1 });

/**
 * Compressing stagger. `i * k` is linearity in another dimension — this
 * bunches later items up, and the deterministic 1–2 frame jitter kills the
 * machine cadence without breaking render determinism.
 */
export const stagger = (i: number, base = 5, power = 0.8, jitter = 1.5): number =>
  Math.pow(i, power) * base + (random(`opus5-stg-${i}`) - 0.5) * 2 * jitter;

/** opacity ramp — short, its own curve, always starts exactly at `at` */
export const fadeIn = (
  frame: number,
  at: number,
  frames = 7,
): number =>
  interpolate(frame, [at, at + frames], [0, 1], { ...CLAMP, easing: FADE });

/**
 * Travel with anticipation: `anticip` frames of counter-move before the real
 * one. Only reads on elements that are ALREADY visible when they move — for an
 * entrance the anticipation window is spent off-screen, so entrances pass 0.
 */
export const travel = (
  frame: number,
  at: number,
  from: number,
  frames = 22,
  anticip = 0,
  easing = EXPO,
): number => {
  if (anticip > 0) {
    return interpolate(
      frame,
      [at - anticip, at, at + frames],
      [0, from * 0.14, 0],
      { ...CLAMP, easing },
    );
  }
  return interpolate(frame, [at, at + frames], [from, 0], {
    ...CLAMP,
    easing,
  });
};

/** scale settle from `from` → 1 on the spring easing */
export const settleScale = (
  frame: number,
  at: number,
  from = 1.06,
  frames = 26,
  easing = SETTLE,
): number =>
  interpolate(frame, [at, at + frames], [from, 1], { ...CLAMP, easing });

/**
 * Count-up on the exponential curve so the number decelerates into its final
 * value instead of ticking at a constant rate.
 */
export const countUp = (
  frame: number,
  at: number,
  to: number,
  frames = 26,
  from = 0,
): number =>
  interpolate(frame, [at, at + frames], [from, to], { ...CLAMP, easing: EXPO });

/**
 * Advance width of a string, so glyphs can be laid out at their own absolute x
 * and still sit exactly where the flowing string put them (canvas measureText
 * kerns the whole run, unlike a row of inline-blocks). Deterministic once the
 * face is in document.fonts — this only ever runs inside the font gate.
 */
const advanceCache = new Map<string, number>();
export const advanceWidth = (
  text: string,
  fontSize: number,
  fontFamily: string,
): number => {
  if (!text || typeof document === "undefined") return 0;
  const key = `${fontSize}|${fontFamily}|${text}`;
  const hit = advanceCache.get(key);
  if (hit !== undefined) return hit;
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return 0;
  ctx.font = `400 ${fontSize}px ${fontFamily}`;
  const width = ctx.measureText(text).width;
  advanceCache.set(key, width);
  return width;
};

/**
 * The camera layer: a slow scale that runs for the whole scene, split by depth
 * so a still frame still breathes. backdrop 1→1+amount, midground ~⅔ of it,
 * foreground ~⅓ — parallax under a single push.
 */
export const camera = (
  local: number,
  dwell: number,
  depth: 0 | 1 | 2 = 0,
  amount = 0.035,
): number => {
  const k = depth === 0 ? 1 : depth === 1 ? 0.62 : 0.3;
  return interpolate(local, [0, dwell], [1, 1 + amount * k], {
    ...CLAMP,
    easing: Easing.linear,
  });
};
