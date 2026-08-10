import React from "react";
import { AbsoluteFill, interpolate, Easing } from "remotion";

import { SceneProps } from "../film";
import {
  CLAMP,
  EXPO,
  SETTLE,
  SETTLE_MARK,
  SETTLE_SOFT,
  camera,
  fadeIn,
} from "../motion";
import { LaunchFastMark } from "../logo";
import { Depth, Words } from "../stage";
import { AXIS, H, INK, MARK_RED, MUTED, PAPER, SANS, W } from "../theme";

/**
 * BEAT 1 — the mark builds itself, in one continuous move.
 *
 * The ring fills, the rocket arrives inside it and flies — levitating on its
 * own axis with exhaust streaming down-left underneath — the ring keeps
 * filling underneath the flight, and the moment it closes it floods to the
 * solid black disc and the wordmark opens beside it.
 *
 * One clock, no cut. An earlier version split this across two beats with a
 * hard match cut in the middle: the ring stalled at a fraction of a turn, the
 * cut swapped it for a finished disc, and because the flex row still reserved
 * its gap for a zero-width wordmark the whole lockup sat thirty pixels left of
 * where the ring had been. Three separate reasons for the same complaint —
 * that it looked broken.
 *
 * The geometry rule that keeps it honest: **the ring's centre and the mark's
 * centre are the same point, and nothing in the row may be wider than the mark
 * until the word actually opens.** Hence the gap lives INSIDE the clipped word
 * box as padding rather than on the flex row — a `gap` on a row whose last
 * child is zero-wide is still sixty pixels of layout.
 *
 * The exhaust is not decoration and it is not a particle system. The mark
 * already contains exactly three exhaust shapes, and they are its motion blur —
 * so the engine firing is THOSE THREE sliding out along the 45° axis and back,
 * each on its own period, and the finished logo is the same three shapes with
 * the sine blended out. Nothing is spawned, nothing is handed over; they just
 * stop where the logo puts them.
 */

export const RING = { cx: 960, cy: 500, r: 150 };

/** the mark's box is the ring's diameter — that is what makes the flood land */
const MARK_0 = RING.r * 2; // 300
const MARK_1 = 190; // where it settles once the word has room

// --- the beat map, in local frames ----------------------------------------
const RING_IN = -4; //  the dotted ring is already coming up on frame 0
const ARC_AT = 4; //  the arc starts drawing
const ARC_END = 66; //  ...and closes
const ROCKET_AT = 12; //  the rocket arrives in the centre
const FLIGHT_AT = 18; //  levitation + exhaust
const FLOOD_AT = 66; //  the closed ring floods to a disc
const FLOOD_LEN = 9;
const WORD_AT = 78; //  the wordmark opens

/**
 * The arc is fast off the mark and then steady. Not the house exponential:
 * a ring that is 80% closed in its first fifth has nothing left to do while
 * the rocket flies, and the whole point is that it is still filling underneath.
 */
const ARC = Easing.bezier(0.24, 0.62, 0.34, 1);

const C = 2 * Math.PI * RING.r;

/**
 * The exhaust is the mark's OWN three streaks, and nothing else.
 *
 * No particle stream, no spawned copies: the logo already contains exactly
 * three exhaust shapes, so the engine firing is those three sliding out along
 * the 45° axis and back, each on its own period. `LaunchFastMark`'s `streaks`
 * prop already drives exactly that — `off = (1 - t) * 26` up the axis, i.e.
 * tucked under the rocket at 0 and at its logo position at 1 — so the flight
 * and the finished lockup are the same three objects at different values of the
 * same parameter. There is nothing to hand over at the end; they just stop.
 *
 * The periods are deliberately non-harmonic. Three streaks on 8 / 10.5 / 13
 * frames drift in and out of phase for the whole beat; make them 8 / 10 / 12
 * and they re-sync every twenty-four frames, which the eye reads as a pulse.
 */
const PUFF = [
  { period: 8, phase: 0 },
  { period: 10.5, phase: 2.1 },
  { period: 13, phase: 4.3 },
];

export const Reveal: React.FC<SceneProps> = ({ local, dwell }) => {
  const cam = camera(local, dwell, 0, 0.03);

  const arc = interpolate(local, [ARC_AT, ARC_END], [0, 1], {
    ...CLAMP,
    easing: ARC,
  });
  const flood = interpolate(local, [FLOOD_AT, FLOOD_AT + FLOOD_LEN], [0, 1], {
    ...CLAMP,
    easing: EXPO,
  });

  // the rocket arrives with the one bit of real overshoot in the film
  const pop = interpolate(local, [ROCKET_AT, ROCKET_AT + 22], [0, 1], {
    ...CLAMP,
    easing: SETTLE_MARK,
  });

  // levitation: it bobs along its OWN axis, not vertically — a rocket at 45
  // degrees that moves up and down is a rocket drawn at 45 degrees
  const flying = interpolate(local, [FLIGHT_AT, FLIGHT_AT + 8], [0, 1], CLAMP) *
    (1 - interpolate(local, [FLOOD_AT - 6, FLOOD_AT + 2], [0, 1], CLAMP));
  const bob = Math.sin((local - FLIGHT_AT) / 4.1) * 5.5 * flying;

  /**
   * One value per streak, driving both the flying rocket and the finished
   * lockup — they are the same three shapes, so they must never be fed
   * different numbers or the flood would show a seam.
   *
   * Firing: a sine per streak, on its own period, between 0.42 (tucked under
   * the rocket, dim) and 1 (out at its logo position, solid). Settling: the
   * sine is blended out to a flat 1 across the flood, so the puff does not
   * stop dead — it lands.
   */
  const settled = interpolate(local, [FLOOD_AT, FLOOD_AT + 16], [0, 1], {
    ...CLAMP,
    easing: SETTLE_SOFT,
  });
  const streaks = PUFF.map((p, i) => {
    const s =
      0.5 + 0.5 * Math.sin(((local - FLIGHT_AT) / p.period) * Math.PI * 2 + p.phase);
    // each engine lights a frame after the one before it
    const lit = interpolate(local, [FLIGHT_AT + i, FLIGHT_AT + 9 + i], [0, 1], CLAMP);
    return (0.42 + 0.58 * s) * lit * (1 - settled) + settled;
  }) as unknown as readonly [number, number, number];

  // the word's box opens; the mark shrinks on its own, slower curve
  const open = interpolate(local, [WORD_AT, WORD_AT + 28], [0, 940], {
    ...CLAMP,
    easing: EXPO,
  });
  const size = interpolate(local, [WORD_AT, WORD_AT + 30], [MARK_0, MARK_1], {
    ...CLAMP,
    easing: SETTLE,
  });
  const gap = size * 0.4;

  return (
    <AbsoluteFill>
      <Depth scale={cam}>
        {/* the ring and the flight sit in frame space, pinned to the mark's
            centre — they must not be laid out by the row that will later grow
            a wordmark, or they would drift left as it opens */}
        <AbsoluteFill
          style={{
            // removed only once the disc has actually reached the ring's
            // radius, not when the word opens: fade it any earlier and the
            // still-visible ring sits beside the already-shrinking disc, which
            // reads as two circles
            opacity: 1 - interpolate(local, [FLOOD_AT + 7, FLOOD_AT + 10], [0, 1], CLAMP),
          }}
        >
          <svg
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            style={{ position: "absolute", inset: 0 }}
          >
            <circle
              cx={RING.cx}
              cy={RING.cy}
              r={RING.r}
              fill="none"
              stroke="rgba(10,10,10,0.3)"
              strokeWidth={2}
              strokeDasharray="3 9"
              strokeLinecap="round"
              opacity={fadeIn(local, RING_IN, 8)}
            />
            {/* the arc, drawn from twelve o'clock, thickening as it closes */}
            <circle
              cx={RING.cx}
              cy={RING.cy}
              r={RING.r}
              fill="none"
              stroke={INK}
              strokeWidth={5 + arc * 4}
              strokeLinecap="round"
              strokeDasharray={`${C * arc} ${C}`}
              transform={`rotate(-90 ${RING.cx} ${RING.cy})`}
            />

          </svg>

          {/* the flying rocket: black glyph, no disc, bobbing on its axis */}
          <div
            style={{
              position: "absolute",
              left: RING.cx - MARK_0 / 2,
              top: RING.cy - MARK_0 / 2,
              width: MARK_0,
              height: MARK_0,
              translate: `${AXIS.x * bob}px ${AXIS.y * bob}px`,
              scale: 0.62 + pop * 0.38,
              opacity: fadeIn(local, ROCKET_AT, 7),
              // masked out exactly where the disc has arrived. Fading it
              // instead would grey the tips that the flood has not reached
              // yet; this hands each pixel over the moment it is covered.
              maskImage: `radial-gradient(circle at 50% 50%, transparent ${
                flood * RING.r
              }px, #000 ${flood * RING.r}px)`,
              WebkitMaskImage: `radial-gradient(circle at 50% 50%, transparent ${
                flood * RING.r
              }px, #000 ${flood * RING.r}px)`,
            }}
          >
            <LaunchFastMark
              size={MARK_0}
              discless
              glyph={INK}
              windowColor={PAPER}
              streaks={streaks}
            />
          </div>
        </AbsoluteFill>

        {/* the flood, and the lockup it turns into. The disc grows from the
            ring's centre and the white glyph is clipped to it, so the rocket
            changes colour exactly where the disc has arrived — no cross-fade,
            no frame where it is half of each. */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            translate: `0px ${RING.cy - 540}px`,
          }}
        >
          <LaunchFastMark
            size={size}
            disc={flood}
            draw={1}
            fill={1}
            streaks={streaks}
            glyph={PAPER}
            // the porthole follows `discColor` by default, so it turns red with
            // the disc — correct, since the window shows whatever is behind the
            // glyph, and behind the glyph is now the disc
            discColor={MARK_RED}
          />
          {/* the gap lives INSIDE the clipped box: a `gap` on the row would be
              sixty pixels of layout even while the word is zero wide, which is
              what shifted the whole lockup left of the ring it grew out of */}
          <div style={{ maxWidth: open, overflow: "hidden", flexShrink: 0 }}>
            <span
              style={{
                display: "block",
                paddingLeft: gap,
                fontFamily: SANS,
                fontWeight: 600,
                fontSize: size * 0.8,
                lineHeight: 1.14,
                color: INK,
                whiteSpace: "nowrap",
                opacity: fadeIn(local, WORD_AT + 2, 9),
              }}
            >
              LaunchFast
            </span>
          </div>
        </div>

        {/* The film's only claim, and the one thing standing in for the two
            problem beats that used to open it: launchfa.st's own H1 with its
            list elided. One line, sentence case, nothing under it. Delete this
            block if the title should carry the beat alone. */}
        <Words
          text="Launch your SaaS without rebuilding it from scratch."
          at={WORD_AT + 17}
          local={local}
          size={40}
          weight={500}
          color={MUTED}
          seed="rv-h"
          style={{
            position: "absolute",
            left: 0,
            top: 690,
            width: W,
            justifyContent: "center",
          }}
        />
      </Depth>
    </AbsoluteFill>
  );
};
