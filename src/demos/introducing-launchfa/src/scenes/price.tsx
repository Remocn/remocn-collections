import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

import { SETTLE_MARK, fadeIn, stagger, travel } from "../motion";
import { Paper } from "../stage";
import {
  BODY,
  BODY_SM,
  CLAMP,
  INK,
  MUTED_FG,
  PAD,
  SANS,
  SPARK,
  TIGHTER,
} from "../theme";
import { Words } from "../type";

/**
 * 7 — The CTA, and the only frame in the film that is allowed a colour.
 *
 * Copy is theirs throughout: the pricing card reads "Ship this week / $49 once",
 * the terms line is "One payment. Lifetime updates. No subscription.", and the
 * proof line is "110+ developers already run LaunchFast in production."
 *
 * The "+" is dropped, because a plus-suffix on a number is banned repo-wide and
 * because it makes a specific claim read as an estimate. Dropping it states
 * something strictly weaker than they claim, so it stays honest.
 *
 * THE AMBER. `text-amber-500` is the single chromatic utility class in
 * launchfa.st's entire homepage markup, and it is on the five-star rating
 * beside the builder avatars. So this film spends its one colour on exactly the
 * same object, once, here — twenty seconds of black and white and then five
 * amber stars. That is the whole reason the accent lands: it is not a
 * decoration applied to a CTA, it is the moment the brand's own restraint
 * breaks, and it happens once.
 */

const STAR =
  "M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z";

const Stars: React.FC<{ local: number; at: number; size: number }> = ({
  local,
  at,
  size,
}) => (
  <div style={{ display: "flex", gap: size * 0.22 }}>
    {[0, 1, 2, 3, 4].map((i) => {
      const d = at + stagger(i, 3.4, 0.8, 0.9, "star");
      // the stars are the one group in the film that gets a bit of overshoot
      // besides the rocket — five identical marks arriving dead flat would read
      // as a rating widget rather than as the film's one flourish
      const s = interpolate(local, [d, d + 18], [0.72, 1], {
        ...CLAMP,
        easing: SETTLE_MARK,
      });
      return (
        <svg
          key={i}
          viewBox="0 0 24 24"
          width={size}
          height={size}
          style={{
            display: "block",
            opacity: fadeIn(local, d, 7),
            transform: `scale(${s})`,
          }}
        >
          <path d={STAR} fill={SPARK} />
        </svg>
      );
    })}
  </div>
);

export const PriceScene: React.FC<{ dwell: number }> = ({ dwell }) => {
  const local = useCurrentFrame();

  return (
    <Paper local={local} dwell={dwell} fieldOpacity={0.5}>
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          gap: 26,
          paddingLeft: PAD,
          paddingRight: PAD,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 22,
            opacity: fadeIn(local, 10, 9),
            transform: `translateX(${travel(local, 10, -26, 12)}px)`,
          }}
        >
          <span
            style={{
              fontFamily: SANS,
              fontSize: 132,
              fontWeight: 600,
              letterSpacing: TIGHTER,
              lineHeight: 1,
              color: INK,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            $49
          </span>
          <span
            style={{
              fontFamily: SANS,
              fontSize: BODY,
              fontWeight: 400,
              color: MUTED_FG,
              opacity: fadeIn(local, 20, 10),
            }}
          >
            once
          </span>
        </div>

        <Words
          text="One payment. Lifetime updates. No subscription."
          at={20}
          local={local}
          size={BODY}
          color={INK}
          weight={400}
          rise={18}
          base={2.4}
          seed="terms"
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            marginTop: 30,
          }}
        >
          {/*
            The caption follows the stars closely (4 frames, not 12). The row is
            centred as a whole and the caption occupies its layout width from
            frame zero even while invisible, so a long gap between the two would
            leave five stars floating well left of centre with nothing beside
            them — which reads as a layout bug rather than as a stagger.
          */}
          <Stars local={local} at={36} size={30} />
          <span
            style={{
              fontFamily: SANS,
              fontSize: BODY_SM,
              fontWeight: 400,
              color: MUTED_FG,
              opacity: fadeIn(local, 40, 10),
              transform: `translateX(${travel(local, 40, -14, 8)}px)`,
              whiteSpace: "nowrap",
            }}
          >
            110 developers already run LaunchFast in production.
          </span>
        </div>
      </AbsoluteFill>
    </Paper>
  );
};
