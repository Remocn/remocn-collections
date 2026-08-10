/**
 * ===========================================================================
 * The wave — creem.io's own section boundary
 * ===========================================================================
 *
 * The site never changes ground colour on a straight edge. Violet meets light
 * on a slow, slightly irregular wave; the invoice card tears along a zigzag.
 * It is the one soft form in an otherwise entirely hard-edged system, and it is
 * the only place the brand admits a curve that isn't a corner radius.
 *
 * So the film's ground changes ride that wave, and nothing else does.
 *
 * The irregularity is deterministic: a sum of three sines whose periods are
 * mutually prime, so the profile never repeats across the frame and never
 * reads as a machine wave. No `Math.random` — renders have to be identical.
 */

import { W } from "../theme";

/** Amplitude of the wave crest, in px, at 1920 wide. */
const AMP = 26;

/**
 * Deterministic wave profile: the vertical offset of the front at horizontal
 * position `x`, for a given `phase`. Three mutually-prime spatial periods.
 */
const profile = (x: number, phase: number) => {
  const u = x / W;
  return (
    AMP * 0.62 * Math.sin(u * Math.PI * 2 * 1 + phase) +
    AMP * 0.26 * Math.sin(u * Math.PI * 2 * 3 - phase * 1.7) +
    AMP * 0.12 * Math.sin(u * Math.PI * 2 * 7 + phase * 0.4)
  );
};

/**
 * A closed path covering everything on one side of the wave.
 *
 * `y` is where the front's mean line sits, in px from the top.
 * `side: "above"` keeps the region from the top of the frame down to the wave;
 * `"below"` keeps the wave down to the bottom.
 *
 * Sampled as a polyline at 4px, which at 1920 is 480 segments — far below the
 * point where the front reads as faceted, and cheaper than fitting cubics.
 *
 * The path is built on ONE line. A CSS value containing a newline is dropped
 * whole by the CSSOM, which renders as no clip at all rather than as an error.
 */
export const wavePath = (
  y: number,
  side: "above" | "below",
  phase = 0,
  height = 1080,
): string => {
  const pts: string[] = [];
  for (let x = 0; x <= W; x += 4) {
    pts.push(`${x} ${(y + profile(x, phase)).toFixed(2)}`);
  }
  const edge = side === "above" ? `${W} 0 L 0 0` : `${W} ${height} L 0 ${height}`;
  return `M ${pts.join(" L ")} L ${edge} Z`;
};
