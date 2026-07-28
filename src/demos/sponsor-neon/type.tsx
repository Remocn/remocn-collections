import React from "react";
import { AbsoluteFill } from "remotion";

import { camera, fadeIn, stagger, travel } from "./motion";
import {
  GRAY_50,
  H2,
  INDENT,
  LH_DENSE,
  PURE_WHITE,
  SANS,
  TIGHTER,
} from "./theme";

/**
 * Stage furniture and type, lifted from `introducing-neon/index.tsx` where these
 * were scene-local. The sponsor spot is a different cut of the same film, so it
 * has to speak in the same grammar — a fresh set of entrance curves would read
 * as a different brand even with an identical palette.
 */

// ---------------------------------------------------------------------------
// Stage furniture
// ---------------------------------------------------------------------------

/**
 * neon.com lays a fixed noise plate over its dark sections (`bg-noise.jpg`, and
 * `noise-background.svg` which is just an feTurbulence at 10%). Static, not
 * animated — a moving grain would crawl on video.
 */
const NOISE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E")`;

export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.05 }) => (
  <AbsoluteFill
    style={{
      backgroundImage: NOISE,
      backgroundSize: "180px 180px",
      opacity,
      mixBlendMode: "overlay",
      pointerEvents: "none",
    }}
  />
);

/**
 * The camera layer — every scene rides one, so a held beat still breathes.
 *
 * THE CAMERA ONLY EVER TOUCHES BACKGROUNDS. It is never allowed to wrap type: a
 * slow scale over text is the classic Remotion jitter, because a glyph raster
 * can only land on a whole device pixel, so once the push drops under ~0.5px
 * per frame the letters hold still for several frames and then snap a full
 * pixel at once. `will-change` here is endorsed precisely because this wrapper
 * is a background — promoting it lets the compositor move a rasterised texture
 * instead of redrawing the field.
 */
export const Cam: React.FC<{
  local: number;
  dwell: number;
  depth?: 0 | 1 | 2;
  amount?: number;
  children: React.ReactNode;
}> = ({ local, dwell, depth = 0, amount = 0.034, children }) => (
  <AbsoluteFill
    style={{
      transform: `scale(${camera(local, dwell, depth, amount)})`,
      willChange: "transform",
    }}
  >
    {children}
  </AbsoluteFill>
);

// ---------------------------------------------------------------------------
// Type
// ---------------------------------------------------------------------------

const wordTransform = (
  axis: "up" | "down" | "left" | "right" | "none",
  d: number,
): string => {
  switch (axis) {
    case "down":
      return `translateY(${-d}px)`;
    case "left":
      return `translateX(${d}px)`;
    case "right":
      return `translateX(${-d}px)`;
    case "none":
      return "none";
    default:
      return `translateY(${d}px)`;
  }
};

export type WordsProps = {
  text: string;
  at: number;
  local: number;
  size: number;
  color: string;
  weight?: number;
  /** px the words travel from, along `axis` */
  rise?: number;
  /**
   * DEFAULTS TO HORIZONTAL, and that is a jitter fix, not a style choice.
   *
   * A browser snaps a glyph's baseline to a whole device pixel, so vertical
   * sub-pixel motion cannot be drawn: the line holds for several frames and
   * then clicks a full pixel. Horizontal advances are NOT snapped the same way
   * — glyph x-positions carry sub-pixel precision — so the identical curve that
   * ticks on Y is smooth on X. `remocn/short-slide-right` is the same
   * conclusion reached independently: one translateX on the run, stagger in
   * opacity only.
   *
   * `up`/`down` are kept because the film uses them, but nothing in this cut
   * should reach for them for TEXT.
   */
  axis?: "up" | "down" | "left" | "right" | "none";
  /** stagger base, frames */
  base?: number;
  power?: number;
  /** transform length; opacity always runs much shorter */
  travelFrames?: number;
  lineHeight?: number;
  tracking?: string;
  seed?: string;
  /** index offset so a second line continues the first line's stagger */
  offset?: number;
  style?: React.CSSProperties;
};

/**
 * A line of type that arrives word by word. The two properties are deliberately
 * divorced: the travel runs ~26 frames on the expo curve, opacity runs 8 on a
 * quad. Same word, two clocks. The stagger compresses (i^0.8) and carries a
 * seeded sub-frame jitter, so the line lands instead of ticking.
 */
export const Words: React.FC<WordsProps> = ({
  text,
  at,
  local,
  size,
  color,
  weight = 400,
  rise = 22,
  axis = "right",
  base = 3.4,
  power = 0.8,
  travelFrames = 26,
  lineHeight = LH_DENSE,
  tracking = TIGHTER,
  seed = "w",
  offset = 0,
  style,
}) => {
  /**
   * The travel window is CLIPPED shorter than the fade window. While type is
   * moving it has to stay faster than ~0.5px per frame or the eased tail parks
   * it in the sub-pixel zone and it clicks a whole pixel every few frames —
   * and every entrance curve here is an expo-out, chosen for its long
   * decelerating tail, which IS the artifact. So position lands early while
   * it is still moving fast and opacity keeps the full curve.
   */
  const travelPx = rise;
  const travelWindow = Math.min(
    travelFrames,
    Math.max(8, Math.round(rise * 0.45)),
  );

  return (
    <span
      style={{
        fontFamily: SANS,
        fontSize: size,
        fontWeight: weight,
        color,
        lineHeight,
        letterSpacing: tracking,
        /**
         * Horizontal entrances travel as ONE MASS, not per word. Per-word X
         * travel makes neighbouring words slide through each other while the
         * stagger runs — on Y the words pass over each other's empty space and
         * nothing collides; on X they share the line box.
         */
        display: axis === "left" || axis === "right" ? "inline-block" : undefined,
        transform:
          axis === "left" || axis === "right"
            ? wordTransform(axis, travel(local, at, travelPx, travelWindow))
            : undefined,
        ...style,
      }}
    >
      {text.split(" ").map((word, i) => {
        const d = at + stagger(i + offset, base, power, 1.2, seed);
        return (
          <span
            key={`${word}-${i}`}
            style={{
              display: "inline-block",
              // `text-indent` INHERITS, and an inline-block is a block
              // container, so TwoTone's first-line indent would otherwise be
              // re-applied in front of every single word.
              textIndent: 0,
              // The word gap is a margin, NOT a space character inside the box.
              // A trailing space inside a `white-space: pre` inline-block does
              // not collapse with the whitespace around it, so each gap renders
              // two-to-three spaces wide and the line reads as justified.
              marginRight: "0.25em",
              opacity: fadeIn(local, d, 8),
              transform:
                axis === "left" || axis === "right"
                  ? undefined
                  : wordTransform(axis, travel(local, d, travelPx, travelWindow)),
              // NO will-change here — promoted per-word spans measured 0.40
              // sustained jerk versus 0.00 for plain ones.
            }}
          >
            {word}
          </span>
        );
      })}
    </span>
  );
};

/**
 * Neon's single most recognisable typographic move: one paragraph in which the
 * lead sentence is full contrast and the continuation drops to a gray, with the
 * site's 96px first-line indent reproduced at the same ratio.
 *
 * The lead and the continuation get different stagger bases so the sentence
 * doesn't arrive as one uniform block of words.
 *
 * The paragraph travels HORIZONTALLY and it travels as ONE MASS: the transform
 * lives on this wrapper and both halves are handed `axis="none"`, so the stagger
 * is carried purely by opacity. Neither half of that is taste.
 *
 * 1. Vertical motion on text ticks — a glyph baseline snaps to a whole device
 *    pixel, so the sub-pixel part of a Y translate simply cannot be drawn.
 *    Horizontal glyph advances are not snapped that way.
 * 2. The two halves must stay INLINE WITH EACH OTHER. Neon's move is one
 *    continuous paragraph whose continuation changes colour mid-sentence, so
 *    giving each half its own transform would make each an `inline-block` — and
 *    the gray half would break onto its own line instead of following the
 *    lead's last word on the same line.
 */
export const TwoTone: React.FC<{
  lead: string;
  rest: string;
  at: number;
  local: number;
  /** the side the paragraph travels in from */
  from?: "left" | "right";
  size?: number;
  leadColor?: string;
  restColor?: string;
  indent?: number;
  width?: number;
  seed?: string;
  style?: React.CSSProperties;
}> = ({
  lead,
  rest,
  at,
  local,
  from = "left",
  size = H2,
  leadColor = PURE_WHITE,
  restColor = GRAY_50,
  indent = INDENT,
  width = 880,
  seed = "tt",
  style,
}) => {
  const leadWords = lead.split(" ").length;
  // one mass, one curve — and the window is clipped to keep it above ~2px/frame
  const dx = travel(local, at, from === "left" ? -30 : 30, 13);
  return (
    <div
      style={{
        width,
        textIndent: indent,
        fontFamily: SANS,
        fontSize: size,
        fontWeight: 400,
        lineHeight: LH_DENSE,
        letterSpacing: TIGHTER,
        transform: `translateX(${dx}px)`,
        ...style,
      }}
    >
      <Words
        text={lead}
        at={at}
        local={local}
        size={size}
        color={leadColor}
        axis="none"
        base={3.6}
        seed={`${seed}-lead`}
      />
      <Words
        text={rest}
        at={at + 7}
        local={local}
        size={size}
        color={restColor}
        axis="none"
        base={2.4}
        seed={`${seed}-rest`}
        offset={leadWords}
      />
    </div>
  );
};
