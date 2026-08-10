/**
 * ===========================================================================
 * The world — gravity, and the things that fall in it
 * ===========================================================================
 *
 * This cut is a physical place, not a stack of panels. Things have weight, they
 * fall, they land, they pile up. That means the film needs kinematics.
 *
 * ANALYTIC, NOT SIMULATED. There is no rigid-body physics package for Remotion,
 * and there must not be one: every frame is rendered independently and possibly
 * out of order, so a stateful simulation would give a different answer depending
 * on which frames were rendered first. Everything here is a closed-form function
 * of (frame, index) — seek to frame 700 cold and it is identical to arriving
 * there by playing.
 *
 * DETERMINISTIC, NOT RANDOM. No `Math.random`. Every per-object variation comes
 * out of `hash(i)` below, which is a plain integer scrambler — same index, same
 * value, every render, forever.
 *
 * AND IT FALLS ON THE BRAND'S AXIS. Gravity here is not straight down: it is
 * biased toward down-RIGHT, because every shadow creem.io draws is offset
 * (N, N). The world leans the way the design system leans.
 */

import { AXIS } from "./theme";

/**
 * A deterministic 0–1 from an integer. Three xorshift-ish rounds — enough
 * scrambling that consecutive indices look unrelated, cheap enough to call per
 * object per frame.
 */
export const hash = (i: number, salt = 0) => {
  let x = (i + 1) * 374761393 + salt * 668265263;
  x = (x ^ (x >>> 13)) * 1274126177;
  x = x ^ (x >>> 16);
  return ((x >>> 0) % 100000) / 100000;
};

/** `hash` remapped to [lo, hi). */
export const rand = (i: number, lo: number, hi: number, salt = 0) =>
  lo + hash(i, salt) * (hi - lo);

/** px per frame², tuned so a sheet crosses a 1080 frame in about a second. */
export const G = 3.4;

/**
 * How far gravity leans off vertical, in degrees.
 *
 * 20°, not 45°. The brand's depth vector is 45°, but a world where things fall
 * at 45° reads as a world tipped on its side. Leaning a fifth of the way there
 * is enough that the fall agrees with the shadows without the frame looking
 * broken — the same trick as a comic panel's speed lines.
 */
const LEAN = 20;
const LEAN_RAD = (LEAN * Math.PI) / 180;

export type Fall = {
  x: number;
  y: number;
  rot: number;
  /** 0 while airborne, 1 once it has settled */
  landed: number;
};

/**
 * A thing dropped at `at`, from `from`, that comes to rest at `restY`.
 *
 * The flight is real kinematics — constant acceleration along the leaned gravity
 * vector, with a per-object sideways drift and a spin. The landing is NOT: at the
 * moment it would pass `restY` it stops dead, with one small settle. Sheets of
 * paper do not bounce, and a bounce here would read as rubber.
 */
export const fall = (
  frame: number,
  at: number,
  i: number,
  { from = -420, restY = 900, spin = 1 } = {},
): Fall => {
  const t = frame - at;
  if (t < 0) return { x: 0, y: from, rot: 0, landed: 0 };

  // time to fall the distance, from restY = from + ½·g·t²·cos(lean)
  const gy = G * Math.cos(LEAN_RAD);
  const tLand = Math.sqrt(Math.max(0, (2 * (restY - from)) / gy));

  const tf = Math.min(t, tLand);
  const drift = rand(i, -1, 1, 7);

  const y = from + 0.5 * gy * tf * tf;
  const x =
    0.5 * G * Math.sin(LEAN_RAD) * tf * tf + drift * 1.1 * tf;

  // the spin slows as it falls, the way a sheet does once it catches air
  const rot = spin * rand(i, -260, 260, 3) * (tf / Math.max(tLand, 1)) ** 0.7;

  if (t <= tLand) return { x, y, rot, landed: 0 };

  // settled: one 4-frame squash of the overshoot and then it is furniture
  const s = Math.min((t - tLand) / 4, 1);
  return {
    x,
    y: y - 7 * (1 - s) * Math.sin(Math.PI * s),
    rot,
    landed: s,
  };
};

/** Travel along the brand's 45° depth axis. */
export const along = (d: number) =>
  `translate(${(d * AXIS.x).toFixed(2)}px, ${(d * AXIS.y).toFixed(2)}px)`;

/**
 * Suction toward a point — how the funnel clears the paper.
 *
 * Everything accelerates toward `to` and shrinks as it arrives, so the pile
 * drains rather than fading. `p` is 0–1 over the whole sweep; each object gets a
 * staggered slice of it so the pile empties from the top down instead of
 * collapsing all at once, which would read as a cut.
 */
export const suck = (
  p: number,
  i: number,
  from: { x: number; y: number },
  to: { x: number; y: number },
) => {
  const lead = rand(i, 0, 0.34, 11);
  const t = Math.max(0, Math.min((p - lead) / (1 - lead), 1));
  // ease-in: it hangs, then the funnel wins
  const e = t * t * t;
  return {
    x: from.x + (to.x - from.x) * e,
    y: from.y + (to.y - from.y) * e,
    scale: 1 - 0.92 * e,
    rot: rand(i, -1, 1, 13) * 420 * e,
    gone: t >= 0.999,
  };
};
