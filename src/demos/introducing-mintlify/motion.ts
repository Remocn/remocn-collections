/**
 * ===========================================================================
 * The verbs
 * ===========================================================================
 *
 * This film has ONE verb — RESOLVE — and it is not a metaphor, it is a number.
 * The field's `amplitude` runs 163 down to 0 and a wave becomes a set of rules;
 * content condenses onto those rules; the amplitude comes back up and the
 * content dissolves back into the field. Everything below is that, at a
 * different scale or on a different property.
 *
 * The rules that hold everywhere:
 *
 * · NOTHING TRAVELS AS A SCENE. No panel slides, no frame pushes, no stage
 *   moves. If a whole rectangle changes position between two beats, the cut has
 *   become a slideshow — which is precisely the failure this film was
 *   commissioned to avoid. Elements may resolve in place, change state in
 *   place, or dissolve; they may not enter from off-frame.
 *
 * · TEXT TRAVELS ON X OR IT DOES NOT TRAVEL. Browsers snap glyph baselines to
 *   whole device pixels while horizontal advances keep sub-pixel precision, so
 *   the identical curve that judders vertically is smooth horizontally. One
 *   translateX on the whole run; the stagger lives in per-word opacity.
 *
 * · OPACITY AND TRANSFORM NEVER SHARE A CURVE OR A LENGTH. Opacity is short and
 *   linear-ish, transform is long and eased. A thing that fades and moves on
 *   one ramp reads as a dissolve; a thing that arrives and then locks reads as
 *   an object.
 *
 * · NO OVERSHOOT ON ANYTHING WITH AN EDGE. Mintlify's system has no bounce in
 *   it — their own easing token is `cubic-bezier(.77,0,.175,1)` and their
 *   transitions are 150-200ms ease-out. A card that wobbles past its own border
 *   is not this brand.
 */

import { interpolate, spring } from "remotion";

import { FPS } from "./theme";

/** `progress`, clamped, over an absolute frame window. Linear — a raw ramp. */
export const win = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/**
 * `win`, but with the front loaded — THE fix for a cut that reads as slow.
 *
 * A linear opacity ramp spends half its frames below 50%, so an element is
 * faint for as long as it is legible and the eye reads the whole window as
 * "still arriving". On a quintic ease-out the same window is 80% opaque a
 * third of the way in: the thing has ARRIVED, and the rest of the window is
 * just the tail settling. Identical duration, completely different pace.
 *
 * Every opacity in this film goes through here. `win` is kept for the places
 * that genuinely want a raw ramp — dissolves, and the field's own curves.
 */
export const winE = (frame: number, from: number, to: number, p = 5) =>
  1 - Math.pow(1 - win(frame, from, to), p);

/** Map a 0..1 progress onto a value range. */
export const at = (p: number, a: number, b: number) => a + (b - a) * p;

/** Ease-out on a power curve. The workhorse. */
export const powOut = (t: number, p = 3) => 1 - Math.pow(1 - t, p);

/** Ease-in on a power curve. */
export const powIn = (t: number, p = 3) => Math.pow(t, p);

/**
 * Ease-in-out with zero velocity at both ends.
 *
 * Every amplitude change uses this. The field is continuous, so its derivative
 * has to be too — a linear ramp on `amplitude` stops dead at the end of the
 * beat and the whole frame visibly clicks.
 */
export const sinInOut = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);

/** Their own `--ease-out-soft`, near enough: a long tail, no overshoot. */
export const softOut = (t: number) => 1 - Math.pow(1 - t, 4);

/**
 * THE SETTLE. Everything that arrives, arrives on this.
 *
 * d24/k480/m0.85 clamped. The first pass ran d30/k320/m1 over 22 frames, which
 * is a correct, tasteful, and slightly funereal curve — it spends its first
 * third barely moving. This is the same shape with the front sharpened: it
 * covers most of its distance in the opening six frames and then settles,
 * which is what "snap" actually is. Still clamped, because Mintlify's own
 * easing token is `cubic-bezier(.77,0,.175,1)` and nothing in this brand
 * bounces past its own edge.
 */
export const settle = (frame: number, from = 0, dur = 16) =>
  spring({
    frame: frame - from,
    fps: FPS,
    config: { damping: 24, stiffness: 480, mass: 0.85, overshootClamping: true },
    durationInFrames: dur,
  });

/** A heavier arrival, for whole surfaces rather than items. */
export const settleHeavy = (frame: number, from = 0, dur = 22) =>
  spring({
    frame: frame - from,
    fps: FPS,
    config: { damping: 40, stiffness: 400, mass: 0.6, overshootClamping: true },
    durationInFrames: dur,
  });

/**
 * RESOLVE — the film's one entrance, in its text form.
 *
 * A run of type arrives by travelling a short distance on X and sharpening: it
 * starts a little blurred and a little wide of where it lands, exactly like the
 * ribbon field resolving out of motion into a legible line. Returns the values
 * for the RUN; the per-word stagger is `wordIn` and lives only in opacity.
 *
 * `dist` is deliberately small. A 34px travel on a 1920 frame is a settle; a
 * 200px travel is a slide, and a slide is what this film does not do.
 */
export const runIn = (
  frame: number,
  from: number,
  { dist = 30, dur = 15, blur = 5 } = {},
) => {
  const s = settle(frame, from, dur);
  return {
    x: (1 - s) * dist,
    /** px of blur remaining; gone in about four frames, not fifteen. */
    blur: (1 - Math.min(1, s * 2.4)) * blur,
    at: s,
  };
};

/**
 * Per-word opacity stagger. `i` is reading order.
 *
 * The stagger compresses — `pow(i, 0.8)` rather than `i` — so a nine-word line
 * does not take three times as long as a three-word line. Long lines that
 * stagger linearly feel like they are being dictated.
 */
export const wordIn = (frame: number, from: number, i: number, step = 1.7) => {
  const t = from + Math.pow(i, 0.78) * step;
  return winE(frame, t, t + 5);
};

/**
 * DISSOLVE — the exit, and the only one.
 *
 * Exits run about 0.45x their entrance and accelerate away from where they
 * settled: a thing that leaves on the same curve it arrived on reads as being
 * un-drawn rather than as leaving. Blur comes back as it goes, so the last
 * thing a word does is become field again.
 */
export const runOut = (
  frame: number,
  from: number,
  { dist = 24, dur = 9, blur = 9 } = {},
) => {
  const t = powIn(win(frame, from, from + dur), 2);
  return { x: -t * dist, blur: t * blur, opacity: 1 - t, at: t };
};

/**
 * The one thing in the film allowed to look like a camera: a slow, continuous
 * scale on the whole world.
 *
 * It never starts or stops on a beat — it runs the entire length of the cut on
 * a single monotonic curve. A push that begins when a scene begins is a scene
 * transition wearing a camera costume.
 */
export const drift = (frame: number, total: number, amount = 0.055) =>
  1 + amount * sinInOut(frame / total);
