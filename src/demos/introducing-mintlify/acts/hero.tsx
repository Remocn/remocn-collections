/**
 * ---------------------------------------------------------------------------
 * IGNITE — frames 0..150
 * ---------------------------------------------------------------------------
 *
 * The film opens on blank paper and lets the brand's own hero write itself onto
 * it. Nothing is composited in, nothing fades up: `revealAt` drives the real
 * `drawRibbonFrame` reveal, so twenty-four ribbons draw from their left ends on
 * twenty-four seeded clocks, and the frame fills the way their homepage fills.
 *
 * ONE LINE OF TYPE. The first cut of this beat had an eyebrow above the
 * headline and a subhead below it, and three stacked text levels in the middle
 * of a frame is a title slide however good the background is. The eyebrow is
 * gone and the subhead has its own beat now, because a beat that has to be
 * explained by a smaller line underneath it is a beat that has not landed.
 *
 * The headline arrives at 86, while the last ribbons are still drawing. That
 * overlap is deliberate — waiting for the field to finish would make the
 * headline a second event, and this is one event.
 */

import { Sequence, useCurrentFrame } from "remotion";

import { ShortSlideRight } from "@/components/remocn/short-slide-right";

import { win } from "../motion";
import { INK, W } from "../theme";

/** Their h1, verbatim. */
const HEADLINE = "The knowledge infrastructure agents build on";

export const Hero: React.FC = () => {
  const frame = useCurrentFrame();

  const IN = 62;
  // Must clear before CYCLE opens at 180 — the two beats are sequential, and an
  // overlap here is two headlines stacked in the middle of the frame, which is
  // the exact thing this cut is not.
  const OUT = 156;

  if (frame < IN - 4 || frame > OUT + 30) return null;

  const gone = win(frame, OUT, OUT + 16);

  return (
    <Sequence from={IN} durationInFrames={OUT - IN + 40} layout="none">
      <div
        style={{
          position: "absolute",
          top: 420,
          left: (W - 1400) / 2,
          width: 1400,
          height: 240,
          opacity: 1 - gone,
          filter: gone > 0 ? `blur(${(gone * 9).toFixed(2)}px)` : undefined,
        }}
      >
        <ShortSlideRight
          className="mint-h1"
          text={HEADLINE}
          fontSize={86}
          fontWeight={500}
          color={INK}
          distance={26}
          staggerDelay={2}
        />
      </div>
    </Sequence>
  );
};
