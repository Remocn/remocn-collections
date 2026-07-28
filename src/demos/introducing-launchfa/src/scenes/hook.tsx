import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

import { Paper } from "../stage";
import { HERO, INK, PAD } from "../theme";
import { Words } from "../type";

/**
 * 1 — The hook.
 *
 * The house opener, shared with the sibling sponsor spots: one line, one stage,
 * nothing else in the frame. It lands on a field that is still igniting, so the
 * backdrop is what fills the second half of the dwell after the type has
 * arrived — the scene keeps moving without the type having to.
 *
 * This is the shortest dwell in the film (58f). The opener's job is to be got
 * through, and holding a line the viewer read in half a second is how a cut
 * starts feeling slow before it has said anything.
 */
export const HookScene: React.FC<{ dwell: number }> = ({ dwell }) => {
  const local = useCurrentFrame();

  return (
    <Paper local={local} dwell={dwell} fieldAt={4} fieldOpacity={0.85}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          paddingLeft: PAD,
          paddingRight: PAD,
        }}
      >
        <Words
          text="Say hello to my new sponsor"
          at={2}
          local={local}
          size={HERO}
          color={INK}
          weight={500}
          rise={30}
          base={3.2}
          seed="hook"
        />
      </AbsoluteFill>
    </Paper>
  );
};
