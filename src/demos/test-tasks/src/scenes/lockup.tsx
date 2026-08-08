import React from "react";
import { interpolate } from "remotion";

import { BEATS } from "../beats";
import { RemocnMarkDraw } from "../logo";
import { INK, MUTED, SANS, clampOpts } from "../theme";

/**
 * Scene 9 — Lockup (f430-450).
 *
 * The mark rises OVER the still-running picture rather than replacing it. The
 * film never goes to a card: the last frame is the first frame, and a card
 * would break the loop.
 *
 * The status line is the one piece of authored type in the whole cut. Export
 * is drawn dimmed in the title bar and never demonstrated, because it still
 * ships disabled — so the outro says what the product actually is.
 */

const STATUS = "early prototype · macOS";

export const Lockup: React.FC<{ frame: number }> = ({ frame }) => {
  const local = frame - BEATS.lockup;
  if (local < 0) return null;

  // A scrim so the mark reads over whatever the inner film happens to be
  // showing. It never reaches opaque — the picture stays visible underneath.
  // 0.72 left the empty state legible straight through the mark and the two
  // read as one cluttered layer. 0.9 sinks the picture to a ground without
  // ever reaching opaque — strip the lockup and frame 449 is still frame 0.
  const scrim = interpolate(local, [0, 10], [0, 0.9], clampOpts);
  const statusOpacity = interpolate(local, [8, 16], [0, 1], clampOpts);

  return (
    <div
      style={{
        alignItems: "center",
        background: `rgba(20, 19, 24, ${scrim})`,
        display: "flex",
        flexDirection: "column",
        gap: 26,
        height: "100%",
        justifyContent: "center",
        position: "absolute",
        width: "100%",
      }}
    >
      <RemocnMarkDraw
        color={INK}
        drawDur={14}
        drawStart={0}
        fillDur={10}
        fillStart={7}
        frame={local}
        size={128}
      />
      <div
        style={{
          color: MUTED,
          fontFamily: SANS,
          fontSize: 30,
          opacity: statusOpacity,
        }}
      >
        {STATUS}
      </div>
    </div>
  );
};
