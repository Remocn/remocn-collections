import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

import { LaunchFastMark } from "../logo";
import { measureText } from "../measure";
import { EXPO, FADE, SETTLE_MARK, SETTLE_SOFT, fadeIn, staggerOut, travel } from "../motion";
import { Paper } from "../stage";
import { BODY, CLAMP, INK, MONO, MUTED_FG, SANS } from "../theme";

/**
 * 2 — The reveal.
 *
 * The mark assembles out of its own four parts, in the order the trace found
 * them (see logo.tsx): the disc irises open, the rocket draws itself along its
 * outline, its fill floods in behind the drawn edge, and only then do the three
 * speed streaks arrive.
 *
 * The streaks are the whole reason this scene is worth 104 frames. They are
 * FOLLOW-THROUGH in the strict sense: they start after the rocket has already
 * stopped, they travel in from up-right along the 45-degree axis (i.e. from
 * where the rocket just was, so they read as its exhaust rather than as three new
 * objects), and they ride `SETTLE_SOFT` while the rocket rode `SETTLE_MARK`. Same
 * delay with the same curve would just be a translated copy of the parent and
 * the four parts would still read as one rigid object.
 *
 * The rocket is also the one element in the entire film permitted to overshoot.
 */
export const RevealScene: React.FC<{ dwell: number }> = ({ dwell }) => {
  const local = useCurrentFrame();

  const MARK = 188;

  // the disc irises open — scale, not opacity, so it reads as an aperture
  const disc = interpolate(local, [4, 26], [0, 1], {
    ...CLAMP,
    easing: Easing.bezier(0.22, 1, 0.28, 1),
  });
  // the outline draws itself
  const draw = interpolate(local, [16, 46], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });
  // the fill floods in BEHIND the drawn edge, on its own shorter curve
  const fill = interpolate(local, [38, 54], [0, 1], { ...CLAMP, easing: FADE });
  // the one sanctioned overshoot in the film
  const rocketScale = interpolate(local, [10, 44], [0.9, 1], {
    ...CLAMP,
    easing: SETTLE_MARK,
  });

  // follow-through: the streaks trail the rocket on an EXPANDING stagger, because
  // they are fanning out rather than assembling
  const streak = (i: number): number => {
    const t = 48 + staggerOut(i, 4.5);
    return interpolate(local, [t, t + 20], [0, 1], {
      ...CLAMP,
      easing: SETTLE_SOFT,
    });
  };
  const streaks: readonly [number, number, number] = [streak(0), streak(1), streak(2)];

  // the wordmark unmasks left-to-right from behind its own clip, and travels as
  // one mass on X
  const wordAt = 58;
  const wordClip = interpolate(local, [wordAt, wordAt + 26], [100, 0], {
    ...CLAMP,
    easing: EXPO,
  });
  const wordDx = travel(local, wordAt, -26, 13);

  /**
   * RECENTRE. A `clipPath` hides pixels but does not shrink the box, so the
   * flex row's width is the FINAL lockup's width from frame zero — which would
   * park the mark at the finished lockup's optical centre and leave it sitting
   * well left of frame centre for the two seconds before the wordmark arrives.
   * Translating the group by half of whatever is still clipped keeps the
   * VISIBLE part centred the whole way through, so the mark lands in the middle
   * of the frame and the pair drifts left together as the name is revealed.
   */
  const wordWidth = React.useMemo(
    () => measureText("LaunchFast", MARK * 0.8, 600, -0.025),
    [MARK],
  );
  const recenter = ((wordClip / 100) * wordWidth) / 2;

  return (
    <Paper local={local} dwell={dwell} fieldOpacity={0.5}>
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 46,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: MARK * 0.36,
            transform: `translateX(${recenter}px)`,
            willChange: "transform",
          }}
        >
          <div
            style={{
              transform: `scale(${rocketScale})`,
              transformOrigin: "50% 50%",
            }}
          >
            <LaunchFastMark
              size={MARK}
              disc={disc}
              draw={draw}
              fill={fill}
              streaks={streaks}
            />
          </div>

          <div style={{ overflow: "hidden", paddingBottom: MARK * 0.06 }}>
            <span
              style={{
                display: "block",
                fontFamily: SANS,
                fontWeight: 600,
                fontSize: MARK * 0.8,
                letterSpacing: "-0.025em",
                lineHeight: 1,
                color: INK,
                whiteSpace: "nowrap",
                clipPath: `inset(-20% ${wordClip}% -20% -4%)`,
                transform: `translateX(${wordDx}px)`,
                willChange: "transform",
              }}
            >
              LaunchFast
            </span>
          </div>
        </div>

        {/*
          The domain, in their own `--font-mono` stack. It arrives long after
          the lockup has settled, and the hold between the two is where the
          scene breathes — the reveal's job is the mark, and giving the mark a
          beat of silence afterwards is what makes it read as a name rather than
          as a slide element.
        */}
        <span
          style={{
            fontFamily: MONO,
            fontSize: BODY,
            fontWeight: 400,
            color: MUTED_FG,
            opacity: fadeIn(local, 84, 12),
            transform: `translateX(${travel(local, 84, -16, 10)}px)`,
          }}
        >
          launchfa.st
        </span>
      </AbsoluteFill>
    </Paper>
  );
};
