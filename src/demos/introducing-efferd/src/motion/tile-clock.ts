import { createContext, useContext } from "react";
import {
  CARD_H,
  CARD_R,
  CARD_W,
  CHIP_H,
  CHIP_R,
  CHIP_W,
} from "../timeline";
import { easeInOut, expoOut, pow5In, pow5Out, progress } from "./ease";

/** Frame the whip starts from, below the frame. */
const WHIP_FROM = 700;
const WHIP_END = 10;

const MORPH_START = 6;
const MORPH_END = 16;

/**
 * The frame the card is considered landed — headlines key off this.
 * `expoOut` has the morph 87% done here, which is where the eye calls it
 * arrived; waiting for the mathematical end would start the headline late.
 */
export const LAND = 13;

/**
 * THE SLOW GROW IS GONE, on purpose. It used to run `1 → 1.08` across the whole
 * hold, and it is the reason the cards shimmered: a scale creeping ~0.001 a
 * frame re-rasterises everything under it every frame, so 1 px borders flicker
 * and hard edges quantise. Integer geometry fixed that for the card's frame,
 * but the content layer still had to carry the scale, and the residue was still
 * visible. Removed rather than mitigated further.
 *
 * "Nothing reaches zero speed" now rests entirely on the parts that were always
 * doing the real work: the data ramps that outlive their tile, the content that
 * is still arriving when the crouch starts, and the crouch-stretch-launch — all
 * of which are either non-geometric or fast enough that resampling is invisible.
 */

const CROUCH_LEN = 6;
const STRETCH_LEN = 4;
const LAUNCH_LEN = 12;
const LAUNCH_TO = -1120;
const CROUCH_SCALE_Y = 0.93;
const STRETCH_SCALE_Y = 1.06;

export type TileClock = {
  /** Local frame inside this tile. */
  f: number;
  /** The tile's total life in frames. */
  life: number;
  /** Frames since the card landed; negative before it lands. */
  since: number;
  /** Frame the crouch begins — the deadline every data ramp overruns. */
  crouchAt: number;
};

export const TileClockContext = createContext<TileClock | null>(null);

/**
 * Deliberately throws rather than defaulting. A tile component that calls this
 * at its own top level sits OUTSIDE the provider `<Tile>` renders, so it would
 * silently read frame 0 forever and every ramp keyed off it would stay at its
 * start value — an icon that never draws, a rule that never wipes, a terminal
 * that never types. That failed silently once; it cannot now. Tiles that need
 * the frame take it from `<Tile>`'s render prop.
 */
export const useTileClock = (): TileClock => {
  const clock = useContext(TileClockContext);
  if (!clock) {
    throw new Error(
      "useTileClock() outside <Tile>. Take the clock from <Tile>'s render prop instead.",
    );
  }
  return clock;
};

export type TileShell = {
  y: number;
  scaleY: number;
  width: number;
  height: number;
  radius: number;
  contentOpacity: number;
  chipOpacity: number;
  clock: TileClock;
};

/**
 * The whole cycle from `motion.md`, as pure numbers. No component reads a frame
 * directly except through this, so retiming the film is a one-file edit.
 */
/**
 * Grow · crouch · stretch · launch — the half of the cycle that every slab on
 * the conveyor shares, including the logo in scene 1. Split out so the mark
 * leaves the frame on exactly the same curve a card does; if the two ever
 * diverged, the opener would stop reading as part of the same belt.
 */
export function slabExit(f: number, life: number) {
  const crouchAt = life - 20;
  const stretchAt = crouchAt + CROUCH_LEN;
  const launchAt = stretchAt + STRETCH_LEN;

  const crouch = progress(f, crouchAt, stretchAt);
  const stretch = progress(f, stretchAt, launchAt);

  return {
    crouchAt,
    launchAt,
    scaleY:
      1 +
      (CROUCH_SCALE_Y - 1) * easeInOut(crouch) +
      (STRETCH_SCALE_Y - CROUCH_SCALE_Y) * easeInOut(stretch),
    yLaunch: LAUNCH_TO * pow5In(progress(f, launchAt, launchAt + LAUNCH_LEN)),
  };
}

/** A break's exit: no crouch, no card — the group just fires off the top. */
export function breakExit(f: number, life: number) {
  const launchAt = life - 16;
  return {
    launchAt,
    yLaunch: LAUNCH_TO * pow5In(progress(f, launchAt, launchAt + LAUNCH_LEN)),
  };
}

export function tileShell(f: number, life: number): TileShell {
  const exit = slabExit(f, life);
  const { crouchAt, scaleY, yLaunch } = exit;

  // whip in from below — power4.out — plus the launch off the top
  const y = WHIP_FROM * (1 - pow5Out(progress(f, 0, WHIP_END))) + yLaunch;

  // morph — the chip unfolds into the card
  const m = expoOut(progress(f, MORPH_START, MORPH_END));
  const width = CHIP_W + (CARD_W - CHIP_W) * m;
  const height = CHIP_H + (CARD_H - CHIP_H) * m;
  const radius = CHIP_R + (CARD_R - CHIP_R) * m;

  return {
    y,
    scaleY,
    width,
    height,
    radius,
    /**
     * Content rides the morph's own curve rather than a separate linear ramp.
     * `expoOut` puts the card at 82% of full size by local frame 9; a content
     * fade that was still at zero there gave three or four frames of a big
     * empty slab at every boundary, which is exactly what an empty frame is.
     */
    contentOpacity: expoOut(progress(f, MORPH_START, MORPH_END - 1)),
    chipOpacity: 1 - progress(f, 6, 12),
    clock: { f, life, since: f - LAND, crouchAt },
  };
}
