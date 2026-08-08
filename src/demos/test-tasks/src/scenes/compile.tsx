import { Easing, interpolate } from "remotion";

import { BEATS } from "../beats";
import { clampOpts } from "../theme";

/**
 * Scene 5 — Compile (f200-250).
 *
 * "Building the project" / "Compiling — {n}%" in the preview pane, while the
 * camera begins to widen. Nothing else moves.
 *
 * The counter runs on an ease-OUT: fast early, crawling at the end, the way a
 * real bundler feels. It starts at the first frame it is visible, never
 * before — a count that has already been running when its plate is revealed
 * reads as a lie.
 */

const COUNT_ENDS = BEATS.live - 2;

export type PreviewState = { phase: "idle" | "building" | "ready"; percent: number };

export const previewAt = (frame: number): PreviewState => {
  if (frame >= BEATS.live) return { percent: 100, phase: "ready" };
  if (frame < BEATS.compile) return { percent: 0, phase: "idle" };

  const percent = interpolate(
    frame,
    [BEATS.compile, COUNT_ENDS],
    [0, 100],
    { ...clampOpts, easing: Easing.out(Easing.cubic) },
  );

  return { percent, phase: "building" };
};
