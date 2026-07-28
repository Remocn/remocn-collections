import React from "react";
import { AbsoluteFill } from "remotion";

import { camera, fadeIn, stagger, travel } from "./motion";
import {
  INK,
  LH_DENSE,
  MUTED_FG,
  PAD,
  SANS,
  SIDEBAR,
  SOFT,
  TIGHT,
  TIGHTER,
} from "./theme";

/**
 * Stage furniture and type.
 *
 * Everything here is inline-style only — zero `className`, zero Tailwind. That
 * is what lets this kit be lifted into the main remocn-demo repo (or any other
 * Remotion project) without dragging a CSS layer behind it, the same way
 * sponsor-neon's kit travelled.
 */

// ---------------------------------------------------------------------------
// Stage
// ---------------------------------------------------------------------------

/**
 * The camera layer — every scene rides one, so a held beat still breathes.
 *
 * THE CAMERA ONLY EVER TOUCHES BACKGROUNDS. It is never allowed to wrap type,
 * because a slow scale over text is the classic Remotion jitter: a glyph raster
 * can only land on a whole device pixel, so once the push drops under ~0.5px
 * per frame the letters hold still for several frames and then snap a full
 * pixel at once. `will-change` is endorsed *here* precisely because this
 * wrapper is a background — promoting it lets the compositor transform a
 * rasterised texture instead of redrawing the field every frame.
 */
export const Cam: React.FC<{
  local: number;
  dwell: number;
  depth?: 0 | 1 | 2;
  amount?: number;
  children: React.ReactNode;
}> = ({ local, dwell, depth = 0, amount = 0.032, children }) => (
  <AbsoluteFill
    style={{
      transform: `scale(${camera(local, dwell, depth, amount)})`,
      willChange: "transform",
    }}
  >
    {children}
  </AbsoluteFill>
);

/**
 * A very fine static grain. Static, never animated — a moving grain crawls on
 * video and, on a white stage, crawls visibly.
 *
 * On paper this is doing real work rather than decorating: a large flat #ffffff
 * field banded by a wipe shows mach bands at the seam, and 2-3% of noise is
 * enough to break them up.
 */
const NOISE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E")`;

export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.028 }) => (
  <AbsoluteFill
    style={{
      backgroundImage: NOISE,
      backgroundSize: "180px 180px",
      opacity,
      mixBlendMode: "multiply",
      pointerEvents: "none",
    }}
  />
);

/**
 * LaunchFast's hairline, which is DOTTED.
 *
 * Their header is `border-b border-dotted border-neutral-200` and every card on
 * the page is `border-soft border-dotted rounded-xl`. It is the one piece of
 * texture a black-and-white site gets to have, and reproducing it as a solid 1px
 * rule — the obvious default — is what would make the film look like a generic
 * minimal template instead of like theirs.
 */
export const DottedRule: React.FC<{
  width?: number | string;
  color?: string;
  thickness?: number;
  vertical?: boolean;
  style?: React.CSSProperties;
}> = ({ width = "100%", color = SOFT, thickness = 2, vertical, style }) => (
  <div
    style={{
      width: vertical ? thickness : width,
      height: vertical ? width : thickness,
      backgroundImage: `repeating-linear-gradient(${
        vertical ? "180deg" : "90deg"
      }, ${color} 0 ${thickness}px, transparent ${thickness}px ${thickness * 2.6}px)`,
      ...style,
    }}
  />
);

/** their card: `border-soft bg-sidebar rounded-xl border border-dotted p-5` */
export const cardStyle = (radius: number): React.CSSProperties => ({
  background: SIDEBAR,
  border: `2px dotted ${SOFT}`,
  borderRadius: radius,
});

// ---------------------------------------------------------------------------
// Type
// ---------------------------------------------------------------------------

export type WordsProps = {
  text: string;
  at: number;
  local: number;
  size: number;
  color?: string;
  weight?: number;
  /** px the run travels from, along `axis` */
  rise?: number;
  /**
   * DEFAULTS TO HORIZONTAL, and that is a jitter fix rather than a taste call.
   *
   * A browser snaps a glyph's baseline to a whole device pixel, so the
   * sub-pixel part of a Y translate cannot be drawn: the line holds for several
   * frames and then clicks a full pixel. Horizontal glyph advances are not
   * snapped that way — x-positions keep sub-pixel precision — so the identical
   * curve that ticks on Y is smooth on X.
   *
   * `up`/`down` exist for non-text callers. Nothing in this cut should reach for
   * them for TEXT.
   */
  axis?: "up" | "down" | "left" | "right" | "none";
  base?: number;
  power?: number;
  travelFrames?: number;
  lineHeight?: number;
  tracking?: string;
  seed?: string;
  /** index offset, so a second run continues the first run's stagger */
  offset?: number;
  style?: React.CSSProperties;
};

/**
 * A run of type that arrives word by word.
 *
 * The two properties are deliberately divorced: travel runs a long expo, opacity
 * runs 8 frames of quad. Same word, two clocks. The stagger compresses (i^0.8)
 * and carries a seeded sub-frame jitter, so the line lands instead of ticking.
 */
export const Words: React.FC<WordsProps> = ({
  text,
  at,
  local,
  size,
  color = INK,
  weight = 400,
  rise = 24,
  axis = "right",
  base = 3.4,
  power = 0.8,
  travelFrames = 26,
  lineHeight = LH_DENSE,
  tracking = TIGHT,
  seed = "w",
  offset = 0,
  style,
}) => {
  const horizontal = axis === "left" || axis === "right";
  /**
   * The travel window is CLIPPED shorter than the fade window: while type is
   * moving it has to stay above roughly 0.5px/frame, or the expo's long
   * decelerating tail parks it in the sub-pixel zone and it clicks a whole pixel
   * every few frames. Position lands early while it is still moving fast;
   * opacity keeps the full curve.
   */
  const window = Math.min(travelFrames, Math.max(8, Math.round(rise * 0.45)));
  const dx = horizontal
    ? travel(local, at, axis === "right" ? -rise : rise, window)
    : 0;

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
         * travel slides neighbouring words through each other while the stagger
         * runs: on Y the words pass over each other's empty space and nothing
         * collides, but on X they share the line box.
         */
        display: horizontal ? "inline-block" : undefined,
        transform: horizontal ? `translateX(${dx}px)` : undefined,
        ...style,
      }}
    >
      {text.split(" ").map((word, i) => {
        const d = at + stagger(i + offset, base, power, 1.2, seed);
        const wd = travel(local, d, rise, window);
        return (
          <span
            key={`${word}-${i}`}
            style={{
              display: "inline-block",
              // `text-indent` INHERITS, and an inline-block is a block
              // container, so a first-line indent on the parent would otherwise
              // be re-applied in front of every single word.
              textIndent: 0,
              // The gap is a MARGIN, not a space character inside the box. A
              // trailing space inside an inline-block does not collapse with the
              // whitespace around it, so each gap would render two-to-three
              // spaces wide and the line would read as justified.
              marginRight: "0.26em",
              opacity: fadeIn(local, d, 8),
              transform: horizontal
                ? undefined
                : axis === "up"
                  ? `translateY(${wd}px)`
                  : axis === "down"
                    ? `translateY(${-wd}px)`
                    : undefined,
              // NO will-change on per-word spans — promoting hundreds of tiny
              // layers costs more than it saves and measurably adds jerk.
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
 * The two-tone paragraph: full-contrast lead, muted continuation.
 *
 * This is LaunchFast's actual typographic habit rather than a borrowed device —
 * their body copy repeatedly runs `text-muted-foreground` with a
 * `<span class="text-foreground font-medium">` promoting the clause that
 * carries the claim ("Production-ready, not prototype-ready.", "Ship this week,
 * not next month."). The film inverts the emphasis (lead dark, tail muted)
 * because on a 62px display line the claim comes first, but the mechanism is
 * theirs.
 *
 * The paragraph travels HORIZONTALLY and as ONE MASS: the transform lives on
 * this wrapper and both halves are handed `axis="none"`, so the stagger is
 * carried purely by opacity. Neither half of that is taste.
 *
 * 1. Vertical motion on text ticks, for the reason spelled out in `Words`.
 * 2. The two halves must stay INLINE WITH EACH OTHER — it is one continuous
 *    paragraph whose colour changes mid-sentence. Giving each half its own
 *    transform would make each an inline-block, and the muted half would break
 *    onto its own line instead of following the lead's last word.
 */
export const TwoTone: React.FC<{
  lead: string;
  rest: string;
  at: number;
  local: number;
  from?: "left" | "right";
  size?: number;
  leadColor?: string;
  restColor?: string;
  weight?: number;
  width?: number;
  seed?: string;
  style?: React.CSSProperties;
}> = ({
  lead,
  rest,
  at,
  local,
  from = "left",
  size,
  leadColor = INK,
  restColor = MUTED_FG,
  weight = 500,
  width = 1320,
  seed = "tt",
  style,
}) => {
  const leadWords = lead.split(" ").length;
  // one mass, one curve — window clipped to keep it above ~2px/frame
  const dx = travel(local, at, from === "left" ? -34 : 34, 14);
  return (
    <div
      style={{
        width,
        fontFamily: SANS,
        fontSize: size,
        fontWeight: weight,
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
        size={size ?? 62}
        color={leadColor}
        weight={weight}
        axis="none"
        base={3.6}
        tracking={TIGHTER}
        seed={`${seed}-lead`}
      />{" "}
      <Words
        text={rest}
        at={at + 7}
        local={local}
        size={size ?? 62}
        color={restColor}
        weight={weight}
        axis="none"
        base={2.4}
        tracking={TIGHTER}
        seed={`${seed}-rest`}
        offset={leadWords}
      />
    </div>
  );
};

/** the scene's left gutter, at the site's own ratio */
export const gutter: React.CSSProperties = { paddingLeft: PAD, paddingRight: PAD };
