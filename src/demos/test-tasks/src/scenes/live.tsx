import React from "react";
import { interpolate } from "remotion";

import { BEATS } from "../beats";
import { clampOpts } from "../theme";

/**
 * Scene 6 — Live (f250-300).
 *
 * The preview goes live and the camera lands on the whole window, then
 * FREEZES. A camera still moving under the dive would smear the match, so it
 * stops before the dive begins rather than during it. That freeze lives in
 * camera.tsx; what lives here is the hand-off from the compiling state to the
 * running film.
 *
 * The hand-off is a MASK, not a crossfade. When one layer must *become*
 * another, hand the pixels over with a mask — fading greys the parts the flood
 * has not reached, and for eight frames the film would be arguing that the
 * preview is nearly real.
 */

const FLOOD_FRAMES = 8;

export const LiveFlood: React.FC<{
  frame: number;
  children: React.ReactNode;
}> = ({ frame, children }) => {
  const flood = interpolate(
    frame,
    [BEATS.live, BEATS.live + FLOOD_FRAMES],
    [0, 1],
    clampOpts,
  );

  // Past the flood the mask is removed entirely rather than left at 100%. A
  // full-frame compositing layer that is "doing nothing" still costs a layer,
  // and on some driver combinations Chrome's tiling repeats the last drawn
  // slice through it.
  if (flood >= 1) return <>{children}</>;

  const r = flood * 140;
  return (
    <div
      style={{
        height: "100%",
        maskImage: `radial-gradient(circle at 50% 50%, #000 ${r}%, transparent ${r + 6}%)`,
        WebkitMaskImage: `radial-gradient(circle at 50% 50%, #000 ${r}%, transparent ${r + 6}%)`,
        width: "100%",
      }}
    >
      {children}
    </div>
  );
};
