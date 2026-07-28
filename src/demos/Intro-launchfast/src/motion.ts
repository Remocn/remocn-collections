import { Easing, interpolate, random } from "remotion";

/**
 * ===========================================================================
 * The motion grammar
 * ===========================================================================
 *
 * One rule governs everything below, and it is the rule that separates a cut
 * from a slide deck:
 *
 *     NO TWO PROPERTIES OF THE SAME ELEMENT SHARE A CURVE OR A LENGTH.
 *
 * Opacity rides a short quad ramp (6-8 frames). Transform rides a long
 * exponential or a damped spring, roughly 3x that length. If they matched, the
 * eye would read one flat event; because they don't, it reads an object
 * arriving and then a light coming up on it.
 *
 * The three linearities this film is built to avoid, in the order they bite:
 *
 *   1. Linearity WITHIN an element -> per-property curves, asymmetric in/out,
 *      exponentials rather than cubics.  (EXPO / FADE / SETTLE / exitOut)
 *   2. Linearity BETWEEN elements -> compressing stagger with deterministic
 *      jitter, follow-through on children, anticipation before travel.
 *      (stagger / SETTLE_SOFT / travel's `anticip`)
 *   3. Linearity of the COMPOSITION -> unequal scene lengths, held beats, a
 *      camera layer that runs under still content, and a different boundary
 *      mechanism at every seam.  (see BEATS in Main.tsx and MOTION.md)
 */

export const CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// ---------------------------------------------------------------------------
// Curves
// ---------------------------------------------------------------------------

/**
 * The expensive curve. ~80% of the distance is covered in the first ~20% of
 * the time and the rest is settling. Reads far more deliberate than
 * Easing.out(Easing.cubic), which spends its time in the middle.
 */
export const EXPO = Easing.bezier(0.16, 1, 0.3, 1);

/** even steeper — for things travelling on the exhaust axis */
export const EXPO_HARD = Easing.bezier(0.12, 1, 0.24, 1);

/** the short opacity ramp — deliberately NOT the transform's curve */
export const FADE = Easing.out(Easing.quad);

/** exits: fast, accelerating, no settle. An exit is never an entrance run backwards. */
export const OUT = Easing.in(Easing.poly(5));

/** transform settle, damped — a real spring expressed as an easing */
export const SETTLE = Easing.spring({ damping: 17, stiffness: 130, mass: 1 });
/** looser: follow-through children trail the parent on their own physics */
export const SETTLE_SOFT = Easing.spring({ damping: 26, stiffness: 88, mass: 1 });
/** the one place real overshoot is allowed: a single mark landing */
export const SETTLE_MARK = Easing.spring({ damping: 12, stiffness: 150, mass: 1 });

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

/** opacity ramp — short, its own curve, always starts exactly at `at` */
export const fadeIn = (frame: number, at: number, frames = 7): number =>
  interpolate(frame, [at, at + frames], [0, 1], { ...CLAMP, easing: FADE });

/** the asymmetric partner: shorter than any entrance, and it accelerates away */
export const fadeOut = (frame: number, at: number, frames = 9): number =>
  interpolate(frame, [at, at + frames], [1, 0], { ...CLAMP, easing: OUT });

/**
 * Travel from `from` px to 0.
 *
 * `anticip > 0` prepends a counter-move: the element pulls the other way for
 * `anticip` frames before committing. Two or three frames is enough and it is
 * the cheapest way to make a move look authored rather than generated. It only
 * reads on elements that are ALREADY on screen when they move — during an
 * entrance the anticipation window is spent off-frame, so entrances pass 0.
 */
export const travel = (
  frame: number,
  at: number,
  from: number,
  frames = 22,
  anticip = 0,
  easing: (t: number) => number = EXPO,
): number => {
  if (anticip > 0) {
    return interpolate(
      frame,
      [at - anticip, at, at + frames],
      [0, from * 0.16, 0],
      { ...CLAMP, easing },
    );
  }
  return interpolate(frame, [at, at + frames], [from, 0], { ...CLAMP, easing });
};

/** scale settle from `from` -> 1 on the spring easing */
export const settleScale = (
  frame: number,
  at: number,
  from = 1.06,
  frames = 26,
  easing: (t: number) => number = SETTLE,
): number =>
  interpolate(frame, [at, at + frames], [from, 1], { ...CLAMP, easing });

/**
 * Count-up on the exponential curve, so the number decelerates into its final
 * value instead of ticking at a constant rate. A linear count reads as a
 * counter; this reads as an arrival.
 */
export const countUp = (
  frame: number,
  at: number,
  to: number,
  frames = 30,
  from = 0,
): number =>
  interpolate(frame, [at, at + frames], [from, to], { ...CLAMP, easing: EXPO });

// ---------------------------------------------------------------------------
// Stagger
// ---------------------------------------------------------------------------

/**
 * `delay = i * k` is linearity in another dimension — it just moves the
 * metronome from time to index. This compresses: the gap between successive
 * items shrinks, so a run of five accelerates into its last member.
 *
 * The jitter is 1-2 frames of deterministic scatter keyed off the seed, which
 * is enough to kill the machine cadence without breaking render determinism
 * (`random()` is Remotion's seeded PRNG — same value every render).
 */
export const stagger = (
  i: number,
  base = 5,
  power = 0.78,
  jitter = 1.4,
  seed = "lf",
): number =>
  Math.pow(i, power) * base + (random(`${seed}-${i}`) - 0.5) * 2 * jitter;

/** the opposite: gaps grow, so a run decelerates and lands heavy on the last */
export const staggerOut = (i: number, base = 4, power = 1.3, seed = "lf-o") =>
  Math.pow(i, power) * base + (random(`${seed}-${i}`) - 0.5) * 2;

/** ±1 deterministic wobble, for scattering rest positions a hair off-grid */
export const jitter = (seed: string, amp = 1): number =>
  (random(seed) - 0.5) * 2 * amp;

// ---------------------------------------------------------------------------
// Camera
// ---------------------------------------------------------------------------

/**
 * The camera is its own layer and it runs whether or not the content moves.
 * A slow push split by depth — backdrop takes the full amount, midground ~2/3,
 * foreground ~1/3 — so a completely still frame still has parallax in it. This
 * is what a held beat is made of: nothing animates, and the shot is not dead.
 */
export const camera = (
  local: number,
  dwell: number,
  depth: 0 | 1 | 2 = 0,
  amount = 0.032,
): number => {
  const k = depth === 0 ? 1 : depth === 1 ? 0.62 : 0.3;
  return interpolate(local, [0, dwell], [1, 1 + amount * k], {
    ...CLAMP,
    easing: Easing.linear,
  });
};

/** lateral drift, in px, for scenes whose subject grows sideways */
export const drift = (
  local: number,
  dwell: number,
  px: number,
  depth: 0 | 1 | 2 = 0,
): number => {
  const k = depth === 0 ? 1 : depth === 1 ? 0.62 : 0.3;
  return interpolate(local, [0, dwell], [0, px * k], {
    ...CLAMP,
    easing: Easing.linear,
  });
};

// ---------------------------------------------------------------------------
// Depth
// ---------------------------------------------------------------------------

/**
 * Blur must always be tied to scale. Softening without shrinking reads as out
 * of focus, i.e. a defect; softening AND shrinking reads as distance. Capped
 * around 11px because past that a mark stops being a mark.
 */
export const depthBlur = (scale: number, cap = 11): number =>
  Math.min(cap, Math.abs(1 - scale) * 46);
