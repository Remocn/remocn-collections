import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { easeOut, progress } from "../motion/ease";
import {
  breakExit,
  LAND,
  type TileClock,
  TileClockContext,
} from "../motion/tile-clock";

/**
 * A break in the conveyor.
 *
 * Eight slabs in a row is a list, not a film — the cards were carrying the
 * whole thirty seconds on their own and the rhythm was flat. A break is what
 * sits between groups of them, and the only rule it has to obey is the belt's:
 * it arrives from below and it leaves off the top.
 *
 * What makes it read as a break rather than another tile is that it is **not a
 * card**. No slab, no border, no shadow — type and geometry directly on the
 * ground. After three seconds of framed UI the absence of the frame is the
 * event.
 *
 * `lead` is not optional in spirit. A break starts six frames before the slab
 * before it has finished leaving, and `pow5In` means that slab has barely moved
 * for the first half of its launch — so anything a break draws at its own frame
 * 0 is drawn ON TOP of a card still sitting at centre. Every break holds its
 * content back until the outgoing slab is more than half off the top.
 *
 * `whip` is for breaks whose content does not already arrive from below. Type
 * does: the word-window device rises through its own masks, so a second
 * arrival under it would be two events where the boundary wants one. A logo
 * does not — without this it simply appears, fully formed, over the card it is
 * supposed to be replacing.
 */
/**
 * 860, not the slabs' 700: a 430 px mark starting at 700 already has its top
 * edge inside the frame before the whip begins, so it sat peeking over the
 * bottom for six frames while the outgoing card was still at centre.
 *
 * And `easeOut`, not the slabs' `pow5Out`. A chip is small and a whip suits it;
 * a mark this size on `pow5Out` covers a third of the distance between the
 * first two frames and reads as a pop rather than a rise.
 */
const WHIP_FROM = 860;
const WHIP_LEN = 14;

export function Break({
  life,
  lead = 4,
  whip = false,
  children,
}: {
  life: number;
  /** Frames of the break spent waiting for the previous slab to clear. */
  lead?: number;
  /** Rise the whole group from below, the way a slab whips in. */
  whip?: boolean;
  children: ReactNode | ((clock: TileClock) => ReactNode);
}) {
  const frame = useCurrentFrame();
  const exit = breakExit(frame, life);

  /** Children run on a clock that starts once the outgoing slab is clearing. */
  const f = frame - lead;
  const clock: TileClock = {
    crouchAt: exit.launchAt - lead,
    f,
    life: life - lead,
    since: f - LAND,
  };
  const body = typeof children === "function" ? children(clock) : children;

  const yWhip = whip
    ? WHIP_FROM * (1 - easeOut(progress(f, 0, WHIP_LEN)))
    : 0;

  return (
    <TileClockContext.Provider value={clock}>
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          transform: `translateY(${yWhip + exit.yLaunch}px)`,
          willChange: "transform",
        }}
      >
        {body}
      </AbsoluteFill>
    </TileClockContext.Provider>
  );
}
