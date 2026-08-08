import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

import { MAX_DEPTH, innerFrame } from "./beats";
import { Camera, cameraAt } from "./camera";
import { previewStageRectVertical } from "./chrome";
import { Lockup } from "./scenes/lockup";
import { LiveFlood } from "./scenes/live";
import { Session } from "./session";
import { STAGE } from "./theme";

export const FRAME_W = 1080;
export const FRAME_H = 1920;

/**
 * The whole picture at one absolute frame: the obsidian stage, the camera, the
 * session, and — once the preview is live — the same film again inside it.
 *
 * The stage bands above and below the window stay EMPTY for all 450 frames.
 * They are the letterbox, and the film has no line to say that the picture is
 * not already saying.
 */
export const FilmAt: React.FC<{ absolute: number; depth?: number }> = ({
  absolute,
  depth = 0,
}) => {
  const capped = depth >= MAX_DEPTH;

  // The terminator is the film's OWN FIRST FRAME, held still.
  //
  // The inherited brief assumed the deepest level would be an 87px sliver
  // nobody could read, and drew a compiling card there. It is not: once the
  // dive lands, every level below fills the frame, so whatever the cap draws
  // is what the viewer stares at for the last two seconds. The first render
  // put "Building the project" fullscreen across the whole back half.
  //
  // Frame 0 is the honest thing to end the regress on, and it costs nothing:
  // the film wraps to it anyway. At f449 the outer clock hands its preview
  // frame 0, so the stack collapses to exactly the picture frame 0 draws and
  // the wrap is a match cut rather than a restart.
  const frame = capped ? 0 : absolute;
  const camera = cameraAt(frame);

  return (
    <AbsoluteFill style={{ backgroundColor: STAGE, overflow: "hidden" }}>
      <Camera frameH={FRAME_H} frameW={FRAME_W} state={camera}>
        <Session
          caretFrame={capped ? absolute : undefined}
          frame={frame}
          preview={capped ? undefined : <InnerFilm outer={absolute} depth={depth} />}
        />
      </Camera>

      {/* The mark sits above the camera, so it does not ride the dive. */}
      {depth === 0 ? <Lockup frame={absolute} /> : null}
    </AbsoluteFill>
  );
};

/**
 * What the preview pane is playing.
 *
 * A full 1080x1920 film rendered into the 288x512 stage rect — an exact
 * 288/1080 = 0.2666… reduction, the reciprocal of the dive's 3.75.
 *
 * It joins the film ALREADY RUNNING at `(outer + 1) mod 450`. That is not a
 * trick to make the arithmetic work: it is what a preview does. The
 * consequence is the ending — at frame 449 the inner clock reads 0, so the
 * film's last frame is its own first frame.
 */
const InnerFilm: React.FC<{ outer: number; depth: number }> = ({
  depth,
  outer,
}) => {
  const rect = previewStageRectVertical();
  return (
    <LiveFlood frame={outer}>
      <div
        style={{
          height: FRAME_H,
          transform: `scale(${rect.width / FRAME_W})`,
          transformOrigin: "0 0",
          width: FRAME_W,
        }}
      >
        <FilmAt absolute={innerFrame(outer)} depth={depth + 1} />
      </div>
    </LiveFlood>
  );
};

/**
 * One beat of the Series in Main. Each scene is its own Series.Sequence, but
 * the picture is continuous across all nine — the film has one camera and no
 * transitions — so every beat renders through the same FilmAt on the ABSOLUTE
 * frame it starts at.
 */
export const Beat: React.FC<{ start: number }> = ({ start }) => (
  <FilmAt absolute={start + useCurrentFrame()} />
);
