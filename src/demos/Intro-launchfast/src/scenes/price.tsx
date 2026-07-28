import React from "react";
import { AbsoluteFill, interpolate } from "remotion";

import { SceneProps } from "../film";
import { CLAMP, EXPO, SETTLE_SOFT, camera, fadeIn, travel } from "../motion";
import { Depth, Words } from "../stage";
import { SANS, SKY_1, SKY_2 } from "../theme";

/**
 * BEAT 6 — the price, on its own.
 *
 * It used to be one line inside a crowded outro, sharing the frame with the
 * rating, the developer count, the domain and the lockup. A one-time price
 * against a category that is entirely subscriptions is the strongest number in
 * the pitch and it was being read past. On its own it gets four seconds and
 * nothing to compete with.
 *
 * `once` is not part of the number and does not arrive with it. It trails by
 * six frames on a looser spring, which is follow-through — and it is also the
 * reading order: the eye takes the figure, then the qualifier that makes the
 * figure mean something.
 */

/**
 * This scene's clock starts at 4, NOT at `lead + 4`.
 *
 * The flick that brings it in TRAVELS it — so it has to be composed while the
 * boundary is still running, or the front hauls an empty frame into place and
 * the price then assembles itself afterwards: two events where the boundary
 * should have given one. The wrapper's own opacity ramp keeps it invisible
 * until the outgoing scene has flown off, so there is no risk of the two
 * overlapping.
 *
 * The number therefore has NO travel of its own. The boundary supplies all the
 * movement; adding a second translate on top of it just makes the arrival
 * mushy. `once` keeps its six-frame lag, because that is follow-through rather
 * than an entrance.
 */
const AT = 4;

export const Price: React.FC<SceneProps> = ({ local, dwell, lead }) => {
  const cam = camera(local, dwell, 0, 0.028);
  const t0 = AT;

  return (
    <AbsoluteFill>
      <Depth scale={cam}>
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 372,
              width: 1920,
              display: "flex",
              alignItems: "baseline",
              justifyContent: "center",
              gap: 26,
            }}
          >
            <span
              style={{
                fontFamily: SANS,
                fontWeight: 600,
                fontSize: 196,
                lineHeight: 1,
                color: SKY_1,
                fontVariantNumeric: "tabular-nums",
                rotate: "0.04deg",
                opacity: fadeIn(local, t0, 9),
              }}
            >
              $49
            </span>
            <span
              style={{
                fontFamily: SANS,
                fontWeight: 500,
                fontSize: 68,
                lineHeight: 1,
                color: SKY_2,
                rotate: "0.04deg",
                opacity: fadeIn(local, t0 + 6, 11),
                translate: `${travel(local, t0 + 6, 30, 26, 0, SETTLE_SOFT)}px 0px`,
              }}
            >
              once
            </span>
          </div>

          <Words
            text="Lifetime updates. No subscription."
            at={t0 + 20}
            local={local}
            size={44}
            weight={500}
            color={SKY_2}
            seed="price-l"
            style={{
              position: "absolute",
              left: 0,
              top: 648,
              width: 1920,
              justifyContent: "center",
            }}
          />

          {/* the one dotted rule on ink, drawn out from the centre — the brand's
              own chrome, and the only thing holding the two lines together */}
          <div
            style={{
              position: "absolute",
              left: 660,
              top: 590,
              width: 600,
              borderTop: "2px dotted rgba(250,250,250,0.28)",
              clipPath: `inset(0% ${
                (1 -
                  interpolate(local, [t0 + 12, t0 + 34], [0, 1], {
                    ...CLAMP,
                    easing: EXPO,
                  })) *
                50
              }% 0% ${
                (1 -
                  interpolate(local, [t0 + 12, t0 + 34], [0, 1], {
                    ...CLAMP,
                    easing: EXPO,
                  })) *
                50
              }%)`,
            }}
          />
        </AbsoluteFill>
      </Depth>
    </AbsoluteFill>
  );
};
