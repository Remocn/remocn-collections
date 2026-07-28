import React from "react";
import { AbsoluteFill, interpolate } from "remotion";

import { SceneProps } from "../film";
import { CLAMP, SETTLE_SOFT, camera, fadeIn } from "../motion";
import { LaunchFastMark } from "../logo";
import { Depth } from "../stage";
import { INK, SANS, SKY_1 } from "../theme";

/**
 * BEAT 8 — the lockup, and nothing else.
 *
 * **THIS SCENE HAS NO EXIT.** An earlier version flew the mark off the top
 * right on the launch axis while everything else cleared underneath it — on
 * paper the film's last move being the brand's own axis, in practice a
 * glitched-looking scramble in the final second. It is gone, and the rule that
 * replaced it is worth keeping: *the last frame of a film is a frame someone
 * screenshots.* Land the mark and hold it.
 *
 * The domain is gone too. A URL under a wordmark is a fourth thing to read at
 * the moment there is nothing left to say.
 *
 * The mark has no disc here: on ink the real lockup is the white glyph on the
 * field, and inverting a black disc onto a black ground would be a shape the
 * brand does not have. Which is also why the porthole is painted INK rather
 * than the disc colour — it is a hole, so it shows whatever is behind the
 * glyph, and here that is the sky.
 */

export const Outro: React.FC<SceneProps> = ({ local, dwell, lead }) => {
  const cam = camera(local, dwell, 0, 0.022);
  const t0 = lead;

  const streaks = [0, 1, 2].map((i) =>
    interpolate(local, [t0 + 8 + i * 4, t0 + 30 + i * 5], [0, 1], {
      ...CLAMP,
      easing: SETTLE_SOFT,
    }),
  ) as unknown as readonly [number, number, number];

  return (
    <AbsoluteFill>
      <Depth scale={cam}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 52,
          }}
        >
          <LaunchFastMark
            size={190}
            discless
            glyph={SKY_1}
            windowColor={INK}
            streaks={streaks}
          />
          <span
            style={{
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: 118,
              lineHeight: 1.1,
              color: SKY_1,
              rotate: "0.04deg",
              // uncovers as the mark is still finishing its climb, so the
              // lockup completes exactly as the front clears rather than
              // being assembled after it
              opacity: fadeIn(local, t0 - 8, 12),
            }}
          >
            LaunchFast
          </span>
        </div>
      </Depth>
    </AbsoluteFill>
  );
};
