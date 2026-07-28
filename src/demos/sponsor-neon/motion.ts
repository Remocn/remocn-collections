import { Easing, interpolate, random, spring } from "remotion";
import { CLAMP } from "./theme";

/**
 * The motion grammar for this cut.
 *
 * One rule governs everything: **two properties of the same element never
 * share a curve or a length.** Opacity rides a short quad ramp; transform
 * rides a long exponential or a damped spring roughly 3× that length. That
 * single split is the difference between "a slide faded in" and "something
 * arrived". A default spring on every property is its own kind of flatness —
 * just a rubberier one.
 */

// ---------------------------------------------------------------------------
// Curves
// ---------------------------------------------------------------------------

/**
 * The expensive curve. ~80% of the distance is covered in the first ~20% of
 * the time and the rest is settling, which reads as deliberate rather than
 * merely eased. This is the default for travel.
 */
export const EXPO = Easing.bezier(0.16, 1, 0.3, 1);

/** the short opacity ramp — deliberately NOT the transform's curve */
export const FADE = Easing.out(Easing.quad);

/** exits are steeper and shorter than entrances; asymmetry kills the template feel */
export const EXIT = Easing.in(Easing.cubic);

/** transform settle, damped — a real spring expressed as an easing */
export const SETTLE = Easing.spring({ damping: 18, stiffness: 130, mass: 1 });

/** looser damping so follow-through children trail their parent */
export const SETTLE_SOFT = Easing.spring({ damping: 26, stiffness: 92, mass: 1 });

/** the one place overshoot is allowed: a single mark landing */
export const SETTLE_MARK = Easing.spring({ damping: 12, stiffness: 150, mass: 1 });

// ---------------------------------------------------------------------------
// Stagger
// ---------------------------------------------------------------------------

/**
 * Compressing stagger. `i * k` is linearity in another dimension — it just
 * moves the metronome from time to index. `i^0.8` bunches later items up so a
 * list lands rather than ticks, and the deterministic sub-frame jitter kills
 * the machine cadence without breaking render determinism.
 */
export const stagger = (
  i: number,
  base = 4.5,
  power = 0.8,
  jitter = 1.4,
  seed = "neon",
): number =>
  Math.pow(i, power) * base + (random(`${seed}-stg-${i}`) - 0.5) * 2 * jitter;

/** expanding stagger — for things that fan OUT (branches, scatter) */
export const staggerOut = (i: number, base = 3.2, power = 1.22): number =>
  Math.pow(i, power) * base;

/** radial stagger: delay by distance from an origin cell, with jitter */
export const staggerRadial = (
  dx: number,
  dy: number,
  perUnit = 2.1,
  jitter = 1.2,
  seed = "r",
): number =>
  Math.hypot(dx, dy) * perUnit +
  (random(`${seed}-${dx}-${dy}`) - 0.5) * 2 * jitter;

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

/** opacity ramp — short, its own curve, always starts exactly at `at` */
export const fadeIn = (frame: number, at: number, frames = 7): number =>
  interpolate(frame, [at, at + frames], [0, 1], { ...CLAMP, easing: FADE });

/** the asymmetric partner of fadeIn — shorter, steeper, no settle */
export const fadeOut = (frame: number, at: number, frames = 5): number =>
  interpolate(frame, [at, at + frames], [1, 0], { ...CLAMP, easing: EXIT });

/**
 * Travel with optional anticipation: `anticip` frames of counter-move before
 * the real one. Only reads on elements that are ALREADY visible when they
 * move — for an entrance the anticipation window is spent off-screen, so
 * entrances pass 0.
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
      [0, from * 0.16, 0],
      { ...CLAMP, easing },
    );
  }
  return interpolate(frame, [at, at + frames], [from, 0], {
    ...CLAMP,
    easing,
  });
};

/** scale settle from `from` → 1 */
export const settleScale = (
  frame: number,
  at: number,
  from = 1.06,
  frames = 26,
  easing = SETTLE,
): number =>
  interpolate(frame, [at, at + frames], [from, 1], { ...CLAMP, easing });

/**
 * Count-up on the exponential curve so a number decelerates into its final
 * value instead of ticking at a constant rate.
 */
export const countUp = (
  frame: number,
  at: number,
  to: number,
  frames = 30,
  from = 0,
): number =>
  interpolate(frame, [at, at + frames], [from, to], { ...CLAMP, easing: EXPO });

/**
 * A real spring, for the few places a curve can't stand in for one — the
 * dot-matrix radii, where hundreds of cells each need their own phase.
 */
export const springAt = (
  frame: number,
  fps: number,
  at: number,
  damping = 15,
  stiffness = 140,
  mass = 1,
): number =>
  spring({
    frame: frame - at,
    fps,
    config: { damping, stiffness, mass },
  });

// ---------------------------------------------------------------------------
// Camera
// ---------------------------------------------------------------------------

/**
 * The camera layer: a slow scale that runs for the whole scene, split by depth
 * so even a static frame breathes. backdrop 1→1+amount, midground ~⅔ of it,
 * foreground ~⅓ — parallax under a single push. Linear on purpose; an eased
 * camera announces itself.
 */
export const camera = (
  local: number,
  dwell: number,
  depth: 0 | 1 | 2 = 0,
  amount = 0.034,
): number => {
  const k = depth === 0 ? 1 : depth === 1 ? 0.62 : 0.3;
  /**
   * The push RUNS OUT and stops, it does not drift for the whole scene.
   *
   * A camera that keeps creeping through the back half of a shot fights the
   * eye exactly when the viewer is trying to read the frame — the sightline
   * never gets to rest on anything. Worse, a linear push never announces that
   * it has finished, so the frame never reads as locked.
   *
   * So: the move decelerates into a stop at ~45% of the dwell and the frame is
   * held still from there. The deceleration is what makes the lock legible,
   * and the stillness is what makes the hold feel deliberate rather than dead.
   * Stillness after motion is a choice; motion everywhere is a default.
   */
  return interpolate(local, [0, dwell * 0.45], [1, 1 + amount * k], {
    ...CLAMP,
    easing: Easing.out(Easing.quad),
  });
};

/**
 * Deliberately no lateral drift export.
 *
 * A sideways camera creep during a hold is unmotivated — it tracks nothing and
 * arrives nowhere, and it pulls the line the viewer is reading out from under
 * them. Removed rather than tuned down: the fix for bad motion is no motion.
 */
