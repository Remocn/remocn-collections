/**
 * ---------------------------------------------------------------------------
 * CYCLE — frames 150..314
 * ---------------------------------------------------------------------------
 *
 * The one thing mintlify.com's hero actually animates, given its own beat
 * rather than being stacked under the headline as a subtitle.
 *
 *     Self-updating documentation for  startups -> enterprises -> agents
 *
 * It is ONE SENTENCE set on one baseline, with the last word swapping in place.
 * That distinction is the whole reason this is now a separate beat: as a second
 * line under a headline it was a caption, and captions are what slides have. On
 * its own, at one size, it is a statement — and the only thing moving in the
 * frame is the word the brand itself rotates.
 *
 * The swap is remocn's `per-word-crossfade`, whose entire job is exchanging one
 * short phrase for another in the same slot without either one travelling. The
 * token sits in a fixed-width slot so the sentence never reflows: "startups"
 * and "enterprises" are four characters apart, and a centred line that
 * re-centres itself mid-swap is the whole sentence sliding.
 */

import { Sequence, useCurrentFrame } from "remotion";

import { PerWordCrossfade } from "@/components/remocn/per-word-crossfade";

import { display } from "../fonts";
import { win } from "../motion";
import { BRAND, INK, W } from "../theme";
import { Run } from "../type";
import { BEAT } from "../world";

/** Their subhead, verbatim, with the rotating token as its own run. */
const LEAD = "Self-updating documentation for";
const TOKENS = ["startups", "enterprises", "agents"] as const;

const SIZE = 60;
/**
 * Sized to "enterprises", the longest token, and its CONTENTS are left-aligned
 * (`.mint-slot`). A 460px slot with centred contents put a visible hole between
 * "for" and "startups"; fixing the left edge means the sentence grows rightward
 * and the only thing that changes on a swap is the word.
 */
const SLOT = 372;

export const Cycle: React.FC = () => {
  const frame = useCurrentFrame();

  const IN = BEAT.cycle + 8;
  const SWAP_1 = BEAT.cycle + 46;
  const SWAP_2 = BEAT.cycle + 88;
  const OUT = BEAT.cycle + 122;

  if (frame < IN - 6 || frame > OUT + 26) return null;

  const gone = win(frame, OUT, OUT + 16);

  return (
    <div
      style={{
        position: "absolute",
        top: 480,
        left: 0,
        width: W,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: 1 - gone,
        filter: gone > 0 ? `blur(${(gone * 8).toFixed(2)}px)` : undefined,
      }}
    >
      <Run from={IN} dist={30} dur={15}>
        <span style={{ ...display(SIZE, INK, 500), whiteSpace: "nowrap" }}>
          {LEAD}
        </span>
      </Run>

      {/* the slot — fixed width, so nothing either side of it ever moves */}
      <div
        style={{
          position: "relative",
          width: SLOT,
          height: 110,
          marginLeft: 16,
        }}
      >
        {frame < SWAP_1 ? (
          // Held. Centred the same way the component centres, so the handover
          // at SWAP_1 moves nothing.
          <Run
            from={IN + 5}
            dist={30}
            dur={15}
            style={{
              height: 110,
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-start",
            }}
          >
            <span style={display(SIZE, BRAND, 500)}>{TOKENS[0]}</span>
          </Run>
        ) : null}

        <Sequence
          from={SWAP_1}
          durationInFrames={SWAP_2 - SWAP_1}
          layout="none"
        >
          <PerWordCrossfade
            className="mint-slot"
            fromText={TOKENS[0]}
            toText={TOKENS[1]}
            fontSize={SIZE}
            fontWeight={500}
            color={BRAND}
          />
        </Sequence>

        <Sequence
          from={SWAP_2}
          durationInFrames={OUT - SWAP_2 + 26}
          layout="none"
        >
          <PerWordCrossfade
            className="mint-slot"
            fromText={TOKENS[1]}
            toText={TOKENS[2]}
            fontSize={SIZE}
            fontWeight={500}
            color={BRAND}
          />
        </Sequence>
      </div>
    </div>
  );
};
