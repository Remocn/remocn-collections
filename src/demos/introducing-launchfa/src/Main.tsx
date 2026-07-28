import React from "react";
import { AbsoluteFill } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";

import { CountScene } from "./scenes/count";
import { HookScene } from "./scenes/hook";
import { OutroScene } from "./scenes/outro";
import { PositioningScene } from "./scenes/positioning";
import { PriceScene } from "./scenes/price";
import { RevealScene } from "./scenes/reveal";
import { SwapScene } from "./scenes/swap";
import { WeekScene } from "./scenes/week";
import { AXIS_BACK_DEG, AXIS_DEG, PAPER } from "./theme";
import { settleSwap, slideRise, streakWipe } from "./transitions";

/**
 * ===========================================================================
 * remocn ✕ LaunchFast — a sponsor spot
 * ===========================================================================
 *
 * 648 frames · 21.6s · 30fps · 1920x1080.
 *
 * See SCRIPT.md for the locked copy and MOTION.md for the grammar. This file
 * owns the one thing neither of those can: RHYTHM.
 *
 * ---------------------------------------------------------------------------
 * Why the dwells are all different numbers
 * ---------------------------------------------------------------------------
 *
 * The third and least obvious place a cut goes flat is not inside an element or
 * between elements — it is between scenes. A film whose shots are all 90 frames
 * delivers information at a constant rate, and a constant rate is experienced
 * as monotony no matter how good the individual shots are. Nothing in the
 * easing can fix it, because the problem is one level up.
 *
 *   58   hook          shortest. The opener is a line to be got through.
 *   104  reveal        the mark has four parts and each needs to be seen.
 *   68   positioning   one paragraph and just enough silence to read it.
 *   78   week          the problem. Short on purpose — a complaint that runs
 *                      long stops being a setup and becomes the subject.
 *   132  swap          longest. This is the product. Everything else is framing.
 *   84   count         the count-up only starts once `slideRise` has put the
 *                      plate on screen, so the whole climb sits in the back
 *                      three-quarters of the shot and needs the room.
 *   76   price         the CTA, plus the film's only colour.
 *   168  outro         the lockup gesture needs its full run.
 *
 * That is 58/104/68/78/132/84/76/168 — no two the same, a 2.9x spread between
 * shortest and longest, and the long ones deliberately adjacent to short ones.
 *
 * Every scene also HOLDS: content finishes arriving well before the dwell ends,
 * and the camera push decelerates to a full stop at ~45% of the dwell (see
 * `camera` in motion.ts). So each beat has a genuinely still tail. Those tails
 * are not dead air — they are the only reason the busy scenes read as busy.
 *
 * ---------------------------------------------------------------------------
 * Why the boundaries keep changing mechanism
 * ---------------------------------------------------------------------------
 *
 *   streakWipe(225°) → settle → drop↓ → slide← → rise↑ → slide→ → streakWipe(45°)
 *
 * An earlier cut spent two of these on a HARD CUT — two frames of photographic
 * negative and then the next scene was simply there, which on paper was the
 * film's best idea, because inverting #fff/#0a0a0a produces the LaunchFast mark
 * at frame size. Watched rather than reasoned about, it did not read as a cut at
 * all: it read as the scene switching with no transition, twice, in the middle
 * of a film whose other boundaries all travel. A device that has to be explained
 * to be seen is not a device.
 *
 * So the middle five boundaries are now all the house slide grammar, and the
 * variety lives in DIRECTION rather than in mechanism:
 *
 *   settle   depth, not the picture plane — a change of subject
 *   drop↓    the dark plate comes down over the light one: night falling
 *   slide←   out of the dark sideways, so the exit is not the entrance reversed
 *   rise↑    the number comes up into place
 *   slide→   back across for the CTA
 *
 * No two adjacent boundaries share a direction, and the two that do share one
 * (both rises) are separated by a lateral slide. The wipes bookend the film, and
 * the final one reverses to 45° so the last move is back up the exhaust axis the
 * cut has been travelling down throughout.
 */

// --- dwells ---------------------------------------------------------------
const S_HOOK = 58;
const S_REVEAL = 104;
const S_POSITION = 76;
const S_WEEK = 92;
const S_SWAP = 132;
const S_COUNT = 84;
const S_PRICE = 88;
const S_OUTRO = 168;

// --- boundaries -----------------------------------------------------------
// Each slide/rise MUST be handed the same number as its `linearTiming`; the
// spring inside it needs real frames, and a presentation only sees progress.
const T_WIPE_IN = 22;
const T_SETTLE = 20;
const T_RISE_DOWN = 22;
const T_SLIDE_RIGHT = 24;
const T_RISE_UP = 26;
const T_SLIDE_LEFT = 20;
const T_WIPE_OUT = 26;

/**
 * The single source of truth for the film's length. If the dwell table above
 * and this constant ever disagree, this constant wins — `Root.tsx` reads it.
 */
export const LAUNCHFA_DURATION =
  S_HOOK +
  S_REVEAL +
  S_POSITION +
  S_WEEK +
  S_SWAP +
  S_COUNT +
  S_PRICE +
  S_OUTRO -
  (T_WIPE_IN +
    T_SETTLE +
    T_RISE_DOWN +
    T_SLIDE_RIGHT +
    T_RISE_UP +
    T_SLIDE_LEFT +
    T_WIPE_OUT);

export const Main: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={S_HOOK}>
        <HookScene dwell={S_HOOK} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={streakWipe({ angle: AXIS_DEG })}
        timing={linearTiming({ durationInFrames: T_WIPE_IN })}
      />

      <TransitionSeries.Sequence durationInFrames={S_REVEAL}>
        <RevealScene dwell={S_REVEAL} />
      </TransitionSeries.Sequence>
      {/* two beats of one thought — a change of subject, not of place */}
      <TransitionSeries.Transition
        presentation={settleSwap({ frames: T_SETTLE })}
        timing={linearTiming({ durationInFrames: T_SETTLE })}
      />

      <TransitionSeries.Sequence durationInFrames={S_POSITION}>
        <PositioningScene dwell={S_POSITION} />
      </TransitionSeries.Sequence>
      {/* into the film's one black room: the dark plate comes DOWN over the
          light one. Night falling is the only reading a top-down entrance has,
          and it is the right one for the beat about losing a week. */}
      <TransitionSeries.Transition
        presentation={slideRise({ from: "top", frames: T_RISE_DOWN })}
        timing={linearTiming({ durationInFrames: T_RISE_DOWN })}
      />

      <TransitionSeries.Sequence durationInFrames={S_WEEK}>
        <WeekScene dwell={S_WEEK} />
      </TransitionSeries.Sequence>
      {/* and back out of it sideways, so the exit is not the entrance played
          backwards. The board arrives from the right as a lit plate. */}
      <TransitionSeries.Transition
        presentation={slideRise({ from: "right", frames: T_SLIDE_RIGHT })}
        timing={linearTiming({ durationInFrames: T_SLIDE_RIGHT })}
      />

      <TransitionSeries.Sequence durationInFrames={S_SWAP}>
        <SwapScene dwell={S_SWAP} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slideRise({ from: "bottom", frames: T_RISE_UP })}
        timing={linearTiming({ durationInFrames: T_RISE_UP })}
      />

      <TransitionSeries.Sequence durationInFrames={S_COUNT}>
        <CountScene dwell={S_COUNT} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slideRise({ from: "left", frames: T_SLIDE_LEFT })}
        timing={linearTiming({ durationInFrames: T_SLIDE_LEFT })}
      />

      <TransitionSeries.Sequence durationInFrames={S_PRICE}>
        <PriceScene dwell={S_PRICE} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={streakWipe({ angle: AXIS_BACK_DEG })}
        timing={linearTiming({ durationInFrames: T_WIPE_OUT })}
      />

      <TransitionSeries.Sequence durationInFrames={S_OUTRO}>
        <OutroScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
