import { Easing, interpolate, random, spring } from "remotion";
import { CLAMP } from "./theme";

/**
 * ===========================================================================
 * The motion grammar
 * ===========================================================================
 *
 * LaunchFast's page is monochrome and almost completely still. A film about it
 * therefore has exactly one register left to work in, and every decision below
 * exists because *motion is carrying the whole brand* — there is no colour to
 * fall back on.
 *
 * There are three separate places a cut goes flat, and swapping `interpolate`
 * for `spring` only addresses part of the first one. A default spring on
 * everything is its own monotony, just a rubberier one.
 *
 *   1. WITHIN one property of one element — fixed by curve choice.
 *   2. BETWEEN elements — fixed by stagger shape, follow-through, anticipation.
 *   3. BETWEEN scenes — fixed by rhythm: unequal dwells, held beats, a camera
 *      that stops, and boundaries that change mechanism.
 *
 * This file owns 1 and 2. Rhythm (3) is owned by `Main.tsx`, where the dwell
 * table lives, because it is a property of the sequence and not of any element.
 */

// ---------------------------------------------------------------------------
// Curves
// ---------------------------------------------------------------------------

/**
 * The expensive curve, and the default for travel.
 *
 * ~80% of the distance is covered in the first ~20% of the time; the remaining
 * 80% of the time is settling. That is what separates a move from an arrival,
 * and it is a bigger perceptual jump than cubic-out → spring.
 *
 * (Deliberately phrased with no quoted word following the preposition:
 * `scan-demos.mjs` harvests package names with a bare import regex, so any
 * prose that happens to match that shape lands a phantom dependency in
 * demo-meta.json. This sentence used to, and did.) `Easing.out(cubic)`
 * reads like an editor's default because its deceleration is gentle enough to
 * still look like constant speed at 30fps.
 */
export const EXPO = Easing.bezier(0.16, 1, 0.3, 1);

/**
 * The opacity ramp — deliberately NOT the transform's curve, and deliberately
 * ~1/3 its length.
 *
 * THE SINGLE MOST IMPORTANT RULE IN THIS FILE: two properties of the same
 * element never share a curve or a duration. If opacity and translate run the
 * same 20 frames on the same bezier, the brain reads one flat slide no matter
 * how good the bezier is, because there is only one event to perceive. Split
 * them and there are two, and the element acquires weight.
 */
export const FADE = Easing.out(Easing.quad);

/**
 * Exits are steeper AND shorter than entrances. Symmetric in/out is the tell of
 * a generated cut: real things arrive with effort and leave without ceremony.
 * Nothing in this film uses the same curve in both directions.
 */
export const EXIT = Easing.in(Easing.cubic);

/** transform settle, damped — a spring expressed as an easing, for the common case */
export const SETTLE = Easing.spring({ damping: 18, stiffness: 130, mass: 1 });

/**
 * Looser and slower, for FOLLOW-THROUGH children. A child that shares its
 * parent's damping is welded to it; the whole point is that the icon inside the
 * card is still settling after the card has stopped.
 */
export const SETTLE_SOFT = Easing.spring({ damping: 26, stiffness: 92, mass: 1 });

/**
 * The only curve in the film allowed to overshoot, and only a single mark is
 * allowed to use it — the rocket landing. Overshoot on more than one element per
 * scene reads as bounce, and bounce reads as a toy.
 */
export const SETTLE_MARK = Easing.spring({ damping: 12, stiffness: 150, mass: 1 });

// ---------------------------------------------------------------------------
// Stagger
// ---------------------------------------------------------------------------

/**
 * COMPRESSING stagger.
 *
 * `delay = i * k` is linearity again — it just moves the metronome from time to
 * index, and a row of eight items on a linear stagger ticks like a clock. The
 * `i^0.8` bunches later items closer together so the group *lands* instead of
 * counting itself out, which is also how a real hand deals cards.
 *
 * The jitter is seeded (`random`, never `Math.random`) so renders stay
 * deterministic, and it is sub-frame-scaled on purpose: 1-2 frames of scatter is
 * enough to break the machine cadence and small enough that no one can point at
 * which item is late.
 */
export const stagger = (
  i: number,
  base = 4.5,
  power = 0.8,
  jitter = 1.4,
  seed = "lf",
): number =>
  Math.pow(i, power) * base + (random(`${seed}-stg-${i}`) - 0.5) * 2 * jitter;

/**
 * EXPANDING stagger, `i^1.22`. The mirror of the above, for things that fan OUT
 * rather than assemble — the streaks leaving the mark, a grid dispersing. Using
 * the compressing one for an outward move makes the group look like it is being
 * sucked back in.
 */
export const staggerOut = (i: number, base = 3.2, power = 1.22): number =>
  Math.pow(i, power) * base;

/** delay by distance from an origin cell — for anything that propagates across a grid */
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

/** opacity in — short, its own curve, always starts exactly at `at` */
export const fadeIn = (frame: number, at: number, frames = 8): number =>
  interpolate(frame, [at, at + frames], [0, 1], { ...CLAMP, easing: FADE });

/** the asymmetric partner — shorter and steeper than its own entrance */
export const fadeOut = (frame: number, at: number, frames = 5): number =>
  interpolate(frame, [at, at + frames], [1, 0], { ...CLAMP, easing: EXIT });

/**
 * Travel from `from` px to 0.
 *
 * The window is CLIPPED shorter than the caller's fade window on purpose. Every
 * entrance curve here is an expo-out, chosen for its long decelerating tail —
 * and that tail is exactly the sub-pixel zone where a glyph raster can no longer
 * land on a new device pixel each frame, so the line holds still for four frames
 * and then clicks a whole pixel. Landing position early, while the element is
 * still moving fast, and letting opacity carry the remaining time is what keeps
 * a settle smooth instead of ticking.
 */
export const travel = (
  frame: number,
  at: number,
  from: number,
  frames = 22,
  easing = EXPO,
): number =>
  interpolate(frame, [at, at + frames], [from, 0], { ...CLAMP, easing });

/**
 * ANTICIPATION — 2-3 frames of counter-move before the real one.
 *
 * The cheapest single thing that makes a move look authored rather than
 * generated: a thing that is about to go left leans right first. Physically it
 * is a wind-up; perceptually it gives the eye a cue to track, so the main move
 * is *followed* rather than merely noticed.
 *
 * ONLY meaningful for elements that are already on screen when they move. For an
 * entrance the anticipation window is spent off-frame where nobody can see it,
 * so entrances must pass through `travel` instead — calling this for one costs
 * three frames of dead air and buys nothing.
 */
export const anticipate = (
  frame: number,
  at: number,
  distance: number,
  frames = 20,
  windUp = 3,
  easing = EXPO,
): number =>
  interpolate(
    frame,
    [at - windUp, at, at + frames],
    [0, -distance * 0.14, distance],
    { ...CLAMP, easing },
  );

/**
 * FOLLOW-THROUGH delay for a child of something that is itself arriving.
 *
 * Returns the frame the child should start on given its parent's start. The
 * child is late by `lag` AND is expected to be handed `SETTLE_SOFT` rather than
 * its parent's curve — both halves are needed. Same delay + same curve is just a
 * translated copy of the parent and the pair still reads as one rigid object.
 */
export const followThrough = (parentAt: number, lag = 4): number =>
  parentAt + lag;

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
 * Count-up on the expo curve, so a number decelerates into its final value.
 * A linear count-up ticks like an odometer and, worse, spends most of its
 * duration on digits nobody is reading.
 */
export const countUp = (
  frame: number,
  at: number,
  to: number,
  frames = 30,
  from = 0,
): number =>
  interpolate(frame, [at, at + frames], [from, to], { ...CLAMP, easing: EXPO });

/** a real spring, for the places a curve can't stand in for one (per-cell phase) */
export const springAt = (
  frame: number,
  fps: number,
  at: number,
  damping = 15,
  stiffness = 140,
  mass = 1,
): number =>
  spring({ frame: frame - at, fps, config: { damping, stiffness, mass } });

// ---------------------------------------------------------------------------
// Camera
// ---------------------------------------------------------------------------

/**
 * The camera layer. Every scene rides one, so even a frame whose content has
 * finished arriving is still alive.
 *
 * Two things about it are load-bearing:
 *
 * 1. IT STOPS. The push decelerates into a full stop at ~45% of the dwell and
 *    the frame is locked from there. A camera that creeps for the whole shot
 *    fights the eye exactly when the viewer is trying to read, and because a
 *    linear creep never announces that it is finished, the frame never reads as
 *    settled. The deceleration is what makes the lock legible; the stillness
 *    afterwards is what makes the hold feel deliberate rather than dead. This
 *    is where the film's pauses come from.
 *
 * 2. IT IS PARALLAXED BY DEPTH. Backdrop gets the full amount, midground ~2/3,
 *    foreground ~1/3, under a single push. Uniform scale on everything is a
 *    zoom; differential scale is a camera.
 *
 * There is deliberately no lateral-drift export. A sideways creep during a hold
 * tracks nothing and arrives nowhere, and it pulls the line being read out from
 * under the reader. The fix for unmotivated motion is no motion.
 */
export const camera = (
  local: number,
  dwell: number,
  depth: 0 | 1 | 2 = 0,
  amount = 0.032,
): number => {
  const k = depth === 0 ? 1 : depth === 1 ? 0.62 : 0.3;
  return interpolate(local, [0, dwell * 0.45], [1, 1 + amount * k], {
    ...CLAMP,
    easing: Easing.out(Easing.quad),
  });
};
