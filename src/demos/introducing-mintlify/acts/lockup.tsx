/**
 * ---------------------------------------------------------------------------
 * LOCKUP — frames 1118..1306
 * ---------------------------------------------------------------------------
 *
 * The amplitude finished its climb back to 163 thirty frames before this beat
 * starts, so the film is already back inside mintlify.com's own hero by the
 * time the mark appears. The last frame and the first frame are the same field
 * at the same settings — the cut is a closed loop, and the only thing that
 * happened in between is that the number went to zero and came back.
 *
 * The mark draws itself in the order its three shapes actually spiral, stroke
 * first with the fill flooding in behind. The wordmark then unmasks left to
 * right from a clip rect rather than sliding: in a film whose premise is that
 * nothing travels, the logo cannot travel either.
 *
 * The closing line is remocn's `line-by-line-slide`, sized so its automatic
 * exit lands past the end of the composition — the last frame of a film is a
 * frame someone screenshots, and it should not be caught mid-dissolve.
 */

import { Sequence, useCurrentFrame } from "remotion";

import { LineByLineSlide } from "@/components/remocn/line-by-line-slide";

import { powOut, settle, win } from "../motion";
import { INK, INK_2, W } from "../theme";
import { Mark, Wordmark } from "../logo";
import { BEAT, TOTAL } from "../world";

/** Their footer's closing statement, verbatim. */
const CLOSER = "The knowledge platform built for agents";

const MARK_SIZE = 118;
const WORD_W = 392;
const GAP = 30;

export const Lockup: React.FC = () => {
  const frame = useCurrentFrame();

  const MARK_IN = BEAT.lockup + 22;
  const WORD_IN = BEAT.lockup + 56;
  const LINE_IN = BEAT.lockup + 84;

  if (frame < MARK_IN - 8) return null;

  // The outline writes over 34 frames; the fill floods in behind it over the
  // last 16 of those, so the shape is never simultaneously hollow and static.
  const draw = powOut(win(frame, MARK_IN, MARK_IN + 24), 2);
  const fill = win(frame, MARK_IN + 15, MARK_IN + 28);

  // The wordmark's box opens from zero width, so flexbox re-centres the pair
  // for free as it grows — the mark drifts left into its final position
  // because the lockup is getting wider, not because anything moved it.
  const open = settle(frame, WORD_IN, 18);

  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 452,
          left: 0,
          width: W,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: GAP * open,
        }}
      >
        <Mark size={MARK_SIZE} draw={draw} fill={fill} color={INK} />
        <div style={{ width: WORD_W * open, overflow: "hidden" }}>
          <Wordmark width={WORD_W} reveal={open} color={INK} />
        </div>
      </div>

      <Sequence
        from={LINE_IN}
        // Long enough that the component's own exit starts after the last
        // frame of the composition.
        durationInFrames={TOTAL - LINE_IN + 46}
        layout="none"
      >
        <div
          style={{
            position: "absolute",
            top: 626,
            left: (W - 1200) / 2,
            width: 1200,
            height: 120,
          }}
        >
          <LineByLineSlide
            className="mint-h1"
            text={CLOSER}
            fontSize={40}
            fontWeight={400}
            color={INK_2}
            distance={30}
          />
        </div>
      </Sequence>

    </>
  );
};
