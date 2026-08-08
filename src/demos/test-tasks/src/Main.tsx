import { AbsoluteFill, Series } from "remotion";

import { BEATS, LENGTHS } from "./beats";
import { Beat } from "./film";
import { STAGE } from "./theme";

/**
 * The film. One composition ("Main"), one Series — a new scene is a new
 * Series.Sequence here plus its own file under ./scenes.
 *
 * All nine beats are hard cuts in the timeline and INVISIBLE in the picture:
 * the camera and the app's state are continuous across every one of them.
 * There is no TransitionSeries and no transition device anywhere in this cut,
 * and that is deliberate. The film's argument is that the preview is really
 * running; an authored boundary would announce, eight times, that a film is
 * being cut.
 *
 * Two of the nine beats — dive and landed — carry no content of their own.
 * They are pure camera, and their curve lives in camera.tsx rather than in a
 * scene file, because splitting one continuous move across two files is how it
 * ends up with a seam in the middle.
 */
export function Main() {
  return (
    <AbsoluteFill style={{ backgroundColor: STAGE }}>
      <Series>
        {/* 1 — the cold open: already two thirds typed, caret travelling */}
        <Series.Sequence durationInFrames={LENGTHS.typing}>
          <Beat start={BEATS.typing} />
        </Series.Sequence>

        {/* 2 — the brief lands, the empty state is replaced */}
        <Series.Sequence durationInFrames={LENGTHS.send}>
          <Beat start={BEATS.send} />
        </Series.Sequence>

        {/* 3 — the action cascade, ending in a Series diff on Main.tsx */}
        <Series.Sequence durationInFrames={LENGTHS.plan}>
          <Beat start={BEATS.plan} />
        </Series.Sequence>

        {/* 4 — the honest beat: Bash waits on a person */}
        <Series.Sequence durationInFrames={LENGTHS.approve}>
          <Beat start={BEATS.approve} />
        </Series.Sequence>

        {/* 5 — Building the project; the camera starts to widen */}
        <Series.Sequence durationInFrames={LENGTHS.compile}>
          <Beat start={BEATS.compile} />
        </Series.Sequence>

        {/* 6 — the preview goes live; the camera lands and FREEZES */}
        <Series.Sequence durationInFrames={LENGTHS.live}>
          <Beat start={BEATS.live} />
        </Series.Sequence>

        {/* 7 — camera only: the dive into the preview rect, an exact 3.75x */}
        <Series.Sequence durationInFrames={LENGTHS.dive}>
          <Beat start={BEATS.dive} />
        </Series.Sequence>

        {/* 8 — camera only: landed. It is playing this film, at this moment */}
        <Series.Sequence durationInFrames={LENGTHS.landed}>
          <Beat start={BEATS.landed} />
        </Series.Sequence>

        {/* 9 — the mark over the still-running picture */}
        <Series.Sequence durationInFrames={LENGTHS.lockup}>
          <Beat start={BEATS.lockup} />
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
}
