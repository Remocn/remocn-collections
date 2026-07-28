import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

import { Paper } from "../stage";
import { H2, PAD } from "../theme";
import { TwoTone } from "../type";

/**
 * 3 — The positioning statement.
 *
 * Their h1, verbatim:
 *
 *   "Launch your SaaS without rebuilding auth, payments, and infra from
 *    scratch."
 *
 * split at the point where the promise ends and the qualifier begins. Nothing
 * else is in the frame. A statement scene that also carries a diagram is a
 * statement nobody reads.
 *
 * CONTENT STARTS AT at={0}, and that is not a stylistic preference. This scene
 * is uncovered by a `lift`, which zeroes the outgoing scene at p=0.3 but does
 * not begin revealing this one until p=0.34 — so for a beat, whatever sits on
 * this plate IS the frame. Starting the paragraph even four frames in leaves a
 * blank white screen at the boundary, which reads as a dropped shot.
 *
 * THE DWELL WAS CUT FROM 92 TO 68. At 92 the paragraph had finished arriving by
 * frame 30 and the camera had locked by 41, which left roughly fifty frames —
 * most of the shot — in which literally nothing on screen changed. A hold is
 * only legible as a hold against motion either side of it; past about twenty
 * still frames the viewer stops reading the sentence and starts waiting, and the
 * shot reads as stalled rather than as deliberate. This is the one scene with
 * nothing in it but type, so it is the one scene that cannot afford the
 * film's standard hold.
 *
 * The camera also runs harder here (5% against the house 3.2%) for the same
 * reason: with no second element in the frame, the backdrop is the only thing
 * that can carry the tail of the shot.
 */
export const PositioningScene: React.FC<{ dwell: number }> = ({ dwell }) => {
  const local = useCurrentFrame();

  return (
    <Paper local={local} dwell={dwell} fieldOpacity={0.55} camAmount={0.05}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          paddingLeft: PAD,
          paddingRight: PAD,
        }}
      >
        <TwoTone
          lead="Launch your SaaS"
          rest="without rebuilding auth, payments, and infra from scratch."
          at={6}
          local={local}
          size={H2}
          width={1400}
          seed="pos"
        />
      </AbsoluteFill>
    </Paper>
  );
};
