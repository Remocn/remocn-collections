import React from "react";
import { AbsoluteFill, interpolate } from "remotion";

import {
  H,
  INK,
  LATTICE_DOT,
  LATTICE_STEP,
  PAPER,
  SANS,
  W,
  latticeInk,
  latticeSky,
} from "./theme";
import { CLAMP, fadeIn, stagger, travel } from "./motion";

/**
 * ===========================================================================
 * The ground
 * ===========================================================================
 *
 * A hard split between the PLATE and the CONTENT, and the film never violates
 * it. The plate is colour + lattice + grain + vignette and it is PINNED — it
 * never travels. Only content travels.
 *
 * That is not fussiness. Translating a whole AbsoluteFill sweeps a flat
 * colour edge across the frame, and over a fine dot lattice on a black/white
 * boundary that edge tears. Pin the plate, cross-fade it, move the content.
 */

/**
 * `tone` 0 = paper, 1 = ink. The two lattices are stacked and cross-faded
 * rather than colour-interpolated, because a mid-tone dot on a mid-tone ground
 * disappears at exactly the moment the ground is changing.
 */
export const Plate: React.FC<{
  tone: number;
  /** the camera's slow push, applied to the plate only */
  scale?: number;
  vignette?: number;
}> = ({ tone, scale = 1, vignette = 0.55 }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundColor: PAPER }} />
    <AbsoluteFill style={{ backgroundColor: INK, opacity: tone }} />
    <AbsoluteFill style={{ scale, transformOrigin: "50% 50%" }}>
      <Lattice color={latticeInk} opacity={1 - tone} />
      <Lattice color={latticeSky} opacity={tone} />
    </AbsoluteFill>
    <Grain opacity={0.05 + tone * 0.05} />
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 78% at 50% 44%, rgba(0,0,0,0) 42%, rgba(0,0,0,${
          vignette * (0.16 + tone * 0.5)
        }) 100%)`,
      }}
    />
  </AbsoluteFill>
);

/**
 * `border-dotted` is the only texture launchfa.st has. Promoted here from a
 * border style to the field itself, where it reads as graph paper on white and
 * as a starfield on black — the same drawing, two meanings, which is what lets
 * the film travel from the desk to the sky without changing its material.
 */
export const Lattice: React.FC<{ color: string; opacity: number }> = ({
  color,
  opacity,
}) => (
  <AbsoluteFill
    style={{
      opacity,
      backgroundImage: `radial-gradient(${color} ${LATTICE_DOT / 2}px, transparent ${
        LATTICE_DOT / 2
      }px)`,
      backgroundSize: `${LATTICE_STEP}px ${LATTICE_STEP}px`,
      backgroundPosition: `${LATTICE_STEP / 2}px ${LATTICE_STEP / 2}px`,
    }}
  />
);

/** static fractal noise, encoded once — cheap, and it keeps flat fills honest */
const GRAIN_URI =
  "url(\"data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E\")";

export const Grain: React.FC<{ opacity: number }> = ({ opacity }) => (
  <AbsoluteFill
    style={{
      opacity,
      backgroundImage: GRAIN_URI,
      backgroundSize: "160px 160px",
      mixBlendMode: "overlay",
      pointerEvents: "none",
    }}
  />
);

// ---------------------------------------------------------------------------
// Chrome
// ---------------------------------------------------------------------------

/**
 * Every rule, card edge and socket border in the film is dotted, because every
 * one of them is on launchfa.st. A solid 1px rule in the same place is what
 * makes a monochrome film look like a default.
 */
export const Dotted: React.FC<{
  /** 0..1 — draws the rule out from its start */
  draw?: number;
  vertical?: boolean;
  color?: string;
  length?: number | string;
  weight?: number;
  style?: React.CSSProperties;
}> = ({
  draw = 1,
  vertical = false,
  color = "rgba(10,10,10,0.28)",
  length = "100%",
  weight = 2,
  style,
}) => (
  <div
    style={{
      width: vertical ? weight : length,
      height: vertical ? length : weight,
      [vertical ? "borderLeft" : "borderTop"]: `${weight}px dotted ${color}`,
      clipPath: vertical
        ? `inset(0% 0% ${(1 - draw) * 100}% 0%)`
        : `inset(0% ${(1 - draw) * 100}% 0% 0%)`,
      ...style,
    }}
  />
);

/** the film's one card: dotted edge, paper fill, the site's own radius */
export const Card: React.FC<{
  children?: React.ReactNode;
  tone?: number;
  style?: React.CSSProperties;
}> = ({ children, tone = 0, style }) => (
  <div
    style={{
      border: `2px dotted ${
        tone > 0.5 ? "rgba(250,250,250,0.30)" : "rgba(10,10,10,0.30)"
      }`,
      borderRadius: 12,
      background: tone > 0.5 ? "rgba(250,250,250,0.035)" : "#ffffff",
      ...style,
    }}
  >
    {children}
  </div>
);

/**
 * The film's only recurring type object. One short line, sentence case, ink or
 * sky — nothing tracked out, nothing shouted, no eyebrow above it. launchfa.st
 * writes in sentences and so does this.
 */
export const Line: React.FC<{
  children: React.ReactNode;
  size?: number;
  weight?: 400 | 500 | 600;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, size = 54, weight = 500, color = INK, style }) => (
  <div
    style={{
      fontFamily: SANS,
      fontWeight: weight,
      fontSize: size,
      lineHeight: 1.16,
      color,
      // a hair off-axis: whole-pixel row snapping under an animated scale is
      // what makes still type shimmer, and 0.04deg is enough to defeat it
      rotate: "0.04deg",
      ...style,
    }}
  >
    {children}
  </div>
);

/**
 * A line that assembles word by word.
 *
 * The words travel on X and never on Y. Text baselines snap to whole pixels
 * under an animated transform and x-advances don't, so a word rising into
 * place shimmers while the same word sliding into place is clean. Every text
 * entrance in this film is horizontal for that reason alone.
 */
export const Words: React.FC<{
  text: string;
  at: number;
  local: number;
  size?: number;
  weight?: 400 | 500 | 600;
  color?: string;
  from?: number;
  base?: number;
  seed?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  at,
  local,
  size = 54,
  weight = 500,
  color = INK,
  from = 22,
  base = 4,
  seed = "w",
  style,
}) => (
  <div
    style={{
      display: "flex",
      flexWrap: "wrap",
      alignItems: "baseline",
      fontFamily: SANS,
      fontWeight: weight,
      fontSize: size,
      lineHeight: 1.16,
      color,
      rotate: "0.04deg",
      ...style,
    }}
  >
    {text.split(" ").map((word, i) => {
      const t = at + stagger(i, base, 0.78, 1.2, seed);
      return (
        <span
          key={`${word}-${i}`}
          style={{
            display: "inline-block",
            whiteSpace: "pre",
            // opacity on its own short quad ramp, travel on the long
            // exponential — the two never share a curve or a length
            opacity: fadeIn(local, t, 8),
            translate: `${travel(local, t, from, 24)}px 0px`,
          }}
        >
          {word}
          {i < text.split(" ").length - 1 ? " " : ""}
        </span>
      );
    })}
  </div>
);

// ---------------------------------------------------------------------------
// Camera
// ---------------------------------------------------------------------------

/**
 * A depth layer. Everything on screen sits in one of three, and the camera
 * scales them by different amounts, so even a frame where nothing animates has
 * parallax running under it.
 */
export const Depth: React.FC<{
  children: React.ReactNode;
  scale: number;
  x?: number;
  y?: number;
  opacity?: number;
  style?: React.CSSProperties;
}> = ({ children, scale, x = 0, y = 0, opacity = 1, style }) => (
  <AbsoluteFill
    style={{
      alignItems: "center",
      justifyContent: "center",
      translate: `${x}px ${y}px`,
      scale,
      opacity,
      transformOrigin: "50% 50%",
      ...style,
    }}
  >
    {children}
  </AbsoluteFill>
);

/** frame-safe centre helpers, so scenes stop recomputing 960/540 */
export const CX = W / 2;
export const CY = H / 2;

export const tail = (local: number, from: number, len: number) =>
  interpolate(local, [from, from + len], [0, 1], CLAMP);
