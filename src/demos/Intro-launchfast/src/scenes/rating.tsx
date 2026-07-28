import React from "react";
import { AbsoluteFill, Easing, interpolate, random } from "remotion";

import { SceneProps } from "../film";
import {
  CLAMP,
  SETTLE_MARK,
  SETTLE_SOFT,
  camera,
  countUp,
  fadeIn,
  stagger,
} from "../motion";
import { Depth } from "../stage";
import { AMBER, H, SANS, SKY_2, W } from "../theme";

/**
 * BEAT 7 — the rating, thrown in.
 *
 * The stars are not faded and scaled into place. Somebody TOSSES them: each one
 * flies a shallow arc up from the lower left and lands in its slot, spinning
 * down as it goes.
 *
 * Why that is worth the code. A fade-and-scale is the same event for every
 * object in every film ever made — it has no direction, no weight and no
 * source, so five of them in a row is five identical nothings. An arc has all
 * three: it comes from somewhere, gravity acts on it, and it arrives. On a
 * five-star rating that reads as a rating being GIVEN rather than a graphic
 * being displayed, which is the difference between proof and decoration.
 *
 * The physics, such as it is:
 *
 *   x  — eased-out, i.e. constant-ish with a little drag
 *   y  — the same parameter through a parabola, so the hump is real rather
 *        than a second animation timed to look like one
 *   rotation — its own springier curve, so the spin settles AFTER the position
 *        does. A star that stops turning the instant it lands was placed.
 *   scale — `SETTLE_MARK`, the film's one licensed overshoot, on the landing
 *
 * The amber is `--color-amber-500`, the single chromatic class on launchfa.st's
 * whole homepage, and it is on the star rating there too. It appears here and
 * nowhere else in the film.
 */

const STAR =
  "M 12 2 L 14.9 8.6 L 22 9.3 L 16.7 14.1 L 18.2 21 L 12 17.4 L 5.8 21 L 7.3 14.1 L 2 9.3 L 9.1 8.6 Z";

const SIZE = 106;
const GAP = 30;
const ROW_W = 5 * SIZE + 4 * GAP;
const ROW_X = (W - ROW_W) / 2;
const ROW_Y = 424;

/** the toss: eased-out horizontal, so it drags a little on the way in */
const FLIGHT = Easing.out(Easing.quad);
const FLIGHT_LEN = 26;

const TOSS = [0, 1, 2, 3, 4].map((i) => ({
  // thrown from below and to the left of the row, each from its own spot —
  // five identical launch points would read as a machine rather than a hand
  fromX: -300 - random(`lf-toss-x-${i}`) * 220,
  fromY: 300 + random(`lf-toss-y-${i}`) * 160,
  arc: 210 + random(`lf-toss-a-${i}`) * 150,
  spin: -150 - random(`lf-toss-r-${i}`) * 190,
}));

export const Rating: React.FC<SceneProps> = ({ local, dwell, lead }) => {
  const cam = camera(local, dwell, 0, 0.03);
  const t0 = lead + 4;
  const devs = Math.round(countUp(local, t0 + 34, 110, 36));

  return (
    <AbsoluteFill>
      <Depth scale={cam}>
        <AbsoluteFill>
          <svg
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            style={{ position: "absolute", inset: 0, overflow: "visible" }}
          >
            {TOSS.map((toss, i) => {
              const at = t0 + stagger(i, 6.5, 0.82, 1.6, "rate");
              const t = interpolate(local, [at, at + FLIGHT_LEN], [0, 1], {
                ...CLAMP,
                easing: FLIGHT,
              });
              if (t <= 0) return null;

              const x0 = ROW_X + i * (SIZE + GAP);
              // one flight parameter drives both axes, so the parabola is the
              // path rather than a vertical animation matched to a horizontal one
              const x = x0 + toss.fromX * (1 - t);
              const y = ROW_Y + toss.fromY * (1 - t) - toss.arc * 4 * t * (1 - t);

              const spin = interpolate(local, [at, at + FLIGHT_LEN + 10], [1, 0], {
                ...CLAMP,
                easing: SETTLE_SOFT,
              });
              const pop = interpolate(local, [at + 4, at + FLIGHT_LEN + 8], [0.62, 1], {
                ...CLAMP,
                easing: SETTLE_MARK,
              });
              const k = (SIZE * pop) / 24;

              return (
                <g
                  key={i}
                  transform={`translate(${x + SIZE / 2} ${y + SIZE / 2}) rotate(${
                    toss.spin * spin
                  }) scale(${k}) translate(-12 -11.5)`}
                  opacity={fadeIn(local, at, 5)}
                >
                  <path d={STAR} fill={AMBER} />
                </g>
              );
            })}
          </svg>

          <div
            style={{
              position: "absolute",
              left: 0,
              top: 640,
              width: W,
              textAlign: "center",
              fontFamily: SANS,
              fontSize: 40,
              fontWeight: 500,
              color: SKY_2,
              fontVariantNumeric: "tabular-nums",
              rotate: "0.04deg",
              opacity: fadeIn(local, t0 + 34, 12),
            }}
          >
            {devs} developers ship on it in production
          </div>
        </AbsoluteFill>
      </Depth>
    </AbsoluteFill>
  );
};
