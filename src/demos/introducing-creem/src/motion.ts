import { interpolate, spring } from "remotion";

import { AXIS, FPS } from "./theme";

/**
 * ===========================================================================
 * The verbs
 * ===========================================================================
 *
 * Creem's system has one gesture — a surface rises away from its extrusion and
 * presses into it, along a fixed 45° vector — so this film has one verb, and
 * everything else is that verb at a different scale.
 *
 * Two rules hold across all of it:
 *
 * · NO VISIBLE OVERSHOOT. Every spring here is `overshootClamping: true`. The
 *   physics is real, the bounce is not wanted, and a neo-brutalist surface that
 *   wobbles past its own border reads as rubber. (The reference doctrine says
 *   the same thing from the other side: smooth long-tail beats bouncy, and
 *   bouncy is the single most common tell of an agent-made cut.)
 *
 * · TRANSFORM AND OPACITY NEVER SHARE A CURVE OR A LENGTH. Arrive, then lock.
 */

/** `progress`, clamped, over an absolute frame window. */
export const win = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/** Ease-in on a power curve. The site's own `--ease-out` inverted. */
export const powIn = (t: number, p = 5) => Math.pow(t, p);

/** Ease-out on a power curve. */
export const powOut = (t: number, p = 3) => 1 - Math.pow(1 - t, p);

/**
 * Ease-in-out with zero velocity at both ends.
 *
 * Every camera move uses this. Velocity has to be zero at each dwell↔move
 * joint or the whole take judders — camera continuity is C1, not C0.
 */
export const sinInOut = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);

/**
 * THE ARRIVAL. A surface lands from raised.
 *
 * d30/k320/m1 is the house settle: fast enough to read as a snap, long enough
 * in the tail to read as weight, and clamped so a 5px black border never
 * crosses its own final position.
 */
export const land = (frame: number, at = 0, dur = 22) =>
  spring({
    frame: frame - at,
    fps: FPS,
    config: { damping: 30, stiffness: 320, mass: 1, overshootClamping: true },
    durationInFrames: dur,
  });

/**
 * A heavier arrival for whole panels and plates. Slower, more mass, same clamp.
 */
export const settle = (frame: number, at = 0, dur = 30) =>
  spring({
    frame: frame - at,
    fps: FPS,
    config: { damping: 60, stiffness: 300, mass: 0.5, overshootClamping: true },
    durationInFrames: dur,
  });

/**
 * ---------------------------------------------------------------------------
 * PRESS — the film's signature, and the site's `:active` state
 * ---------------------------------------------------------------------------
 *
 * On creem.io a press is two simultaneous changes, and they are the SAME
 * change seen twice: the surface translates +(1,1) while its extrusion goes
 * 3px → 0px. The surface travels down the depth axis by exactly the amount of
 * depth it loses. That is why it reads as physical — the shadow's near edge
 * never moves, only its far edge, so the surface visibly closes the gap to its
 * own footprint instead of sliding across it.
 *
 * `p` = 0 fully raised, 1 fully flush. Returns the two values that must always
 * be applied together.
 */
export const press = (p: number, lift: number) => ({
  /** the remaining extrusion, in px, offset (n, n) */
  n: lift * (1 - p),
  /** the surface's own travel along the axis, in px */
  travel: lift * p,
});

/** The release curve. A surface springs back up; it does not float. */
export const release = (frame: number, at = 0, dur = 12) =>
  1 - land(frame, at, dur);

/**
 * THE RELEASE — how everything in this film arrives.
 *
 * A press ends by letting go, so every element enters as the thing coming back
 * UP out of the ground: from a +45° offset (where a pressed surface sits) and
 * from slightly oversized, springing to rest. This is the user's own tuned settle
 * standard — items from ×1.24 on d30/k320/m1, opacity in ~5 frames, staggered ~3
 * — with the axis offset added so the arrival is a release rather than a zoom.
 *
 * Returns the transform and the opacity for one item. Every scene's entrance uses
 * this and nothing else, so the boundary and the scene are one gesture.
 */
export const rise = (
  frame: number,
  at: number,
  { dist = 26, over = 0.16, dur = 22 } = {},
) => {
  const s = land(frame, at, dur);
  const off = dist * (1 - s);
  const sc = 1 + over * (1 - s);
  return {
    transform:
      s > 0.999
        ? undefined
        : `${along(off)} scale(${sc.toFixed(4)})`,
    // 2 frames. A white panel arriving over violet at 40% opacity is a pale
    // lavender rectangle, and a run of those reads as a dissolve — which is what
    // it looked like at 5. The travel and the ×1.16 are what carry the arrival;
    // opacity exists only to stop a single-frame aliasing pop.
    opacity: win(frame, at, at + 2),
    /** raw spring progress, for anything that needs to follow the same clock */
    at: s,
  };
};

/**
 * A raised surface's box-shadow. THE atom of the whole design system.
 *
 * `n` is the extrusion in px; the offset is always (n, n) because on every
 * surface creem.io ships, x equals y. Zero blur, zero spread — a neo-brutalist
 * shadow is a hard copy of the shape, not a light effect.
 */
export const extrusion = (n: number, color: string) =>
  n <= 0.05 ? "none" : `${n}px ${n}px 0px 0px ${color}`;

/**
 * Travel along the depth axis. Positive `d` presses in (down-right), negative
 * rises out (up-left) — the same sign convention as the site's `:active` and
 * `:hover` translates.
 */
export const along = (d: number) =>
  `translate(${(d * AXIS.x).toFixed(3)}px, ${(d * AXIS.y).toFixed(3)}px)`;

/**
 * ---------------------------------------------------------------------------
 * Text entrances
 * ---------------------------------------------------------------------------
 *
 * Text travels on X or it does not travel. Browsers snap glyph BASELINES to
 * whole device pixels while horizontal advances keep sub-pixel precision, so
 * the identical curve that ticks vertically is smooth horizontally.
 *
 * The mechanism, which matters as much as the axis: ONE translateX on the whole
 * run, and the stagger lives purely in per-word OPACITY. Per-word X travel puts
 * words on a shared line box sliding through each other.
 */
export const runIn = (frame: number, at: number, dist = 34) => ({
  x: (1 - land(frame, at, 20)) * dist,
});

/** Per-word opacity stagger. `i` is reading order. */
export const wordIn = (frame: number, at: number, i: number, step = 3) =>
  win(frame, at + i * step, at + i * step + 6);
