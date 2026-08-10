/**
 * ===========================================================================
 * Introducing Creem
 * ===========================================================================
 *
 * WORK IN PROGRESS — act 1 only, 270 frames, 9s.
 *
 * Three complete cuts were rejected before this one, all for the same reason:
 * whatever the framing device, the frame always contained a rectangle with a
 * headline that things slid onto. This cut has no panels in it at all. It is a
 * physical place with gravity, two circular protagonists, and headlines that are
 * objects in the place rather than captions over it.
 *
 * Act 1 is being shown on its own before the rest is built. A fourth blind
 * thirty-second film would cost thirty seconds of rework; this costs nine.
 */

import { AbsoluteFill } from "remotion";

import { Act1, ACT1 } from "./act1";
import { useBrandFonts } from "./fonts";
import { VIOLET } from "./theme";

export const TOTAL = ACT1;

export const Main: React.FC = () => {
  const fonts = useBrandFonts();

  // Until both faces resolve, paint the ground and nothing else — a headline
  // measured in Arial and re-measured in Gasoek One reflows on the first frame
  // that is not a still.
  if (!fonts) return <AbsoluteFill style={{ backgroundColor: VIOLET }} />;

  return <Act1 />;
};
