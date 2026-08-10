/**
 * ===========================================================================
 * Kinetic type — the headline as a physical object
 * ===========================================================================
 *
 * A slam is a HARD ON. The word is not there, then it is there at ×1.18, and it
 * settles to ×1 over five frames. No fade, no travel, no bounce.
 *
 * Three reasons it is built that way and not as a slide:
 *
 * · A fade-in has no impact by definition — it is the absence of an event.
 * · Text travels on X or it does not travel: browsers snap glyph BASELINES to
 *   whole device pixels while keeping horizontal advances sub-pixel, so anything
 *   that moves type vertically ticks. A pure scale over five frames is fast
 *   enough that no half-pixel crossing is ever on screen long enough to see.
 * · And a hard on is what "on the beat" means. The word lands on ONE frame.
 *
 * The settle is overshoot-clamped: this brand's letterforms are already heavy
 * enough that a wobble reads as rubber.
 */

import type { CSSProperties } from "react";

import { land } from "./motion";
import { W } from "./theme";

export type SlamLine = {
  /** the words, in order */
  words: string[];
  /** frame each word lands, relative to the slam's own start */
  beats: number[];
};

/**
 * One line of slammed type.
 *
 * `accent` recolours a slice of the words — the site colours the second half of
 * several of its headlines in peach, and doing it per-word here keeps that
 * without needing two separate runs.
 */
export const Slam: React.FC<{
  frame: number;
  at: number;
  line: SlamLine;
  style: CSSProperties;
  accent?: { color: string; from: number };
  /** applied to the whole line, e.g. to drop it out of frame */
  transform?: string;
  opacity?: number;
}> = ({ frame, at, line, style, accent, transform, opacity }) => (
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      width: W,
      transform,
      opacity,
      willChange: transform ? "transform" : undefined,
    }}
  >
    <div style={{ ...style, whiteSpace: "nowrap", display: "flex" }}>
      {line.words.map((w, i) => {
        const beat = at + line.beats[i];
        const hit = frame >= beat;
        /*
         * ×1.10 → ×1 over 5 frames, clamped.
         *
         * Not ×1.18: a scale is drawn about the word's own centre and does NOT
         * change its layout box, so an 18% overshoot spills into the neighbouring
         * word and for four frames the line reads "Sellsoftware".
         */
        const s = 1 + 0.1 * (1 - land(frame, beat, 5));
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: hit ? 1 : 0,
              transform: `scale(${s.toFixed(4)})`,
              color: accent && i >= accent.from ? accent.color : undefined,
              // the gap is margin, not a space character: inside an inline-block
              // a trailing space in `white-space: pre` does not collapse
              marginRight: i < line.words.length - 1 ? "0.3em" : undefined,
              textIndent: 0,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  </div>
);
