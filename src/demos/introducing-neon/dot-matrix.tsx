import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, random } from "remotion";
import { CLAMP, GREEN, TEAL } from "./theme";
import { springAt, staggerRadial, FADE } from "./motion";

/**
 * ============================================================================
 * Neon's dot lattice — the construction system behind every icon on neon.com,
 * reverse-engineered from their own SVGs and turned into a motion engine.
 * ============================================================================
 *
 * Pull `autoscaling.svg`, `features.svg` or `auth.svg` off the site and every
 * one of them is the same thing: a square lattice of pitch P where each cell
 * holds a circle (`<rect>` with `rx` = half its width) whose diameter is
 * *quantized* to a five-step ladder. Measuring the rects:
 *
 *   pitch          9.4685
 *   diameters      6.026  4.304  3.444  2.583  1.722
 *   as k/11 · P    7/11   5/11   4/11   3/11   2/11
 *
 * So every Neon icon is expressible as a grid of digits k ∈ {0,2,3,4,5,7},
 * and the three icons decode exactly:
 *
 *   autoscaling        features           auth (9×8, denser packing)
 *   0 0 0 0 0 7        0 4 7 7 4 0        0 0 0 2 0 0 0 0
 *   0 7 0 0 7 7        4 7 4 4 7 4        2 0 0 0 0 0 2 0
 *   7 5 7 7 5 5        7 4 2 2 4 7        0 4 0 4 0 4 0 0
 *   5 5 5 5 5 4        7 4 2 2 4 7        0 0 7 0 7 0 0 0
 *   3 3 3 3 3 3        4 7 4 4 7 4        0 4 0 7 0 4 0 2
 *   2 2 2 2 2 2        0 4 7 7 4 0        0 0 7 0 7 0 0 0
 *                                         0 4 0 4 0 4 0 0
 *                                         2 0 0 0 0 0 2 0
 *                                         0 0 0 2 0 0 0 0
 *
 * Because the whole language is one integer per cell, it *animates*: lerp the
 * digits and an icon grows, breathes, or morphs into another icon; drive the
 * per-cell delay off distance and the lattice gains a wavefront. That is this
 * cut's connective tissue — it is Neon's own visual grammar in motion, not a
 * generic particle grid.
 */

/** rows of digits; `0` means no dot */
export type Matrix = string[];

/** the k=7 dot's diameter as a fraction of the pitch, from the real icons */
export const DOT_MAX = 7 / 11;

/** the real icons, transcribed cell-for-cell from neon.com's SVGs */
export const ICON = {
  /** autoscaling.svg — a staircase whose treads thin out as they descend */
  autoscaling: ["000007", "070077", "757755", "555554", "333333", "222222"],
  /** features.svg — the four-fold rosette */
  features: ["047740", "474474", "742247", "742247", "474474", "047740"],
  /** auth.svg — a keyhole inside a diamond of sentinels */
  auth: [
    "00020000",
    "20000020",
    "04040400",
    "00707000",
    "04070402",
    "00707000",
    "04040400",
    "20000020",
    "00020000",
  ],
} satisfies Record<string, Matrix>;

/**
 * Icons authored in the same language for the primitives Neon draws as flat
 * art rather than lattices. Same pitch, same five-step ladder, same 6×6 frame —
 * so they sit in a row with the real ones without reading as a different set.
 */
export const GLYPH = {
  /** stacked cylinders — Postgres */
  database: ["077770", "700007", "044440", "700007", "044440", "077770"],
  /** keyhole — Better Auth (6×6 restatement of the real 9×8) */
  key: ["027720", "070070", "070070", "027720", "000700", "000440"],
  /** chevron — Functions */
  functions: ["700000", "070000", "007000", "007000", "070000", "700000"],
  /** a cube that branches — Object Storage */
  storage: ["077770", "740047", "704407", "704407", "740047", "077770"],
  /** a funnel — AI Gateway */
  gateway: ["700007", "070070", "007700", "004400", "000700", "000700"],
  /** the branch fork — Instant branching */
  branch: ["700000", "070000", "007770", "070004", "700000", "000000"],
} satisfies Record<string, Matrix>;

const digit = (m: Matrix, row: number, col: number): number => {
  const line = m[row];
  if (!line) return 0;
  const ch = line[col];
  if (!ch) return 0;
  const n = Number(ch);
  return Number.isFinite(n) ? n : 0;
};

export const matrixSize = (m: Matrix): { cols: number; rows: number } => ({
  rows: m.length,
  cols: m.reduce((w, r) => Math.max(w, r.length), 0),
});

// ---------------------------------------------------------------------------

export type DotGridProps = {
  cols: number;
  rows: number;
  /** centre-to-centre spacing, px */
  pitch: number;
  /** ladder value 0..7 for a cell — the whole shape lives in this function */
  k: (col: number, row: number) => number;
  /** per-cell scale multiplier 0..1, i.e. the animation */
  scale?: (col: number, row: number) => number;
  color?: string | ((col: number, row: number) => string);
  opacity?: number | ((col: number, row: number) => number);
  /** diameter of a k=7 dot as a fraction of pitch */
  dotMax?: number;
  /** px of drop-shadow bloom on the whole lattice */
  glow?: number;
  style?: React.CSSProperties;
};

/**
 * The raw lattice. Everything else in this file is a shape function fed to it.
 * Rendered as SVG circles so the quantised radii stay exact at any scale.
 */
export const DotGrid: React.FC<DotGridProps> = ({
  cols,
  rows,
  pitch,
  k,
  scale,
  color = GREEN,
  opacity = 1,
  dotMax = DOT_MAX,
  glow = 0,
  style,
}) => {
  const w = cols * pitch;
  const h = rows * pitch;
  const dots: React.ReactNode[] = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const kv = k(col, row);
      if (kv <= 0) continue;
      const s = scale ? scale(col, row) : 1;
      if (s <= 0.001) continue;
      const r = ((kv / 7) * dotMax * pitch * s) / 2;
      if (r < 0.06) continue;
      const o = typeof opacity === "function" ? opacity(col, row) : opacity;
      if (o <= 0.004) continue;
      dots.push(
        <circle
          key={`${col}-${row}`}
          cx={col * pitch + pitch / 2}
          cy={row * pitch + pitch / 2}
          r={r}
          fill={typeof color === "function" ? color(col, row) : color}
          opacity={o}
        />,
      );
    }
  }

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{
        display: "block",
        overflow: "visible",
        filter: glow > 0 ? `drop-shadow(0 0 ${glow}px ${GREEN}88)` : undefined,
        ...style,
      }}
    >
      {dots}
    </svg>
  );
};

// ---------------------------------------------------------------------------

export type IconMatrixProps = {
  matrix: Matrix;
  /** matrix to morph *from*; digits are lerped cell-wise */
  from?: Matrix;
  /** 0 = `from`, 1 = `matrix` */
  morph?: number;
  /** total width in px; pitch is derived */
  size: number;
  /** frame the build starts on, relative to the caller's local clock */
  at?: number;
  /** where the wavefront starts, in normalised grid coords */
  origin?: { x: number; y: number };
  color?: string | ((col: number, row: number) => string);
  opacity?: number;
  glow?: number;
  /** frames per unit of grid distance */
  spread?: number;
  style?: React.CSSProperties;
  seed?: string;
};

/**
 * An icon that assembles. Each dot springs up on its own delay, set by its
 * distance from `origin` plus a seeded jitter, so the lattice fills as a soft
 * front rather than a sweep — and the springs are individually detuned so no
 * two dots settle on the same frame.
 */
export const IconMatrix: React.FC<IconMatrixProps> = ({
  matrix,
  from,
  morph = 1,
  size,
  at = 0,
  origin = { x: 0, y: 1 },
  color = GREEN,
  opacity = 1,
  glow = 0,
  spread = 2.4,
  style,
  seed = "icon",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { cols, rows } = matrixSize(matrix);
  const pitch = size / cols;

  const ox = origin.x * (cols - 1);
  const oy = origin.y * (rows - 1);

  return (
    <DotGrid
      cols={cols}
      rows={rows}
      pitch={pitch}
      color={color}
      opacity={opacity}
      glow={glow}
      style={style}
      k={(col, row) => {
        const target = digit(matrix, row, col);
        if (!from || morph >= 1) return target;
        const src = digit(from, row, col);
        return src + (target - src) * morph;
      }}
      scale={(col, row) => {
        const delay = staggerRadial(col - ox, row - oy, spread, 1.3, seed);
        // each dot gets its own damping so the lattice never settles in unison
        const damp = 11 + random(`${seed}-d-${col}-${row}`) * 7;
        return springAt(frame, fps, at + delay, damp, 150);
      }}
    />
  );
};

// ---------------------------------------------------------------------------

export type DotFieldProps = {
  /** px of the lattice pitch */
  pitch?: number;
  width: number;
  height: number;
  /** 0→1 sweep of the covering wavefront */
  progress: number;
  /** direction of the front, degrees; 0 = left→right */
  angle?: number;
  /** width of the front as a fraction of the sweep */
  soft?: number;
  /** true = dots grow in as the front passes; false = they shrink away */
  grow?: boolean;
  colorA?: string;
  colorB?: string;
  seed?: string;
  style?: React.CSSProperties;
};

const mixHex = (a: string, b: string, t: number): string => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const m = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `#${m.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};

/**
 * A full-bleed lattice that a wavefront sweeps across — the fullscreen form of
 * the same system, and the body of the `dotFieldCover` transition. The
 * horizontal green→teal ramp is Neon's own banner gradient; the per-cell
 * ladder value is seeded noise biased toward the large end so the field reads
 * as their halftone rather than as a uniform dot screen.
 */
export const DotField: React.FC<DotFieldProps> = ({
  pitch = 16,
  width,
  height,
  progress,
  angle = 22,
  soft = 0.34,
  grow = true,
  colorA = GREEN,
  colorB = TEAL,
  seed = "field",
  style,
}) => {
  const cols = Math.ceil(width / pitch) + 1;
  const rows = Math.ceil(height / pitch) + 1;

  const rad = (angle * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);
  // Normalise the projection to 0..1 for ANY angle. Taking |dx|·cols + |dy|·rows
  // as the span only works while dx and dy are positive; past 90° the raw
  // projection goes negative, every cell lands ahead of the front, and the
  // field never clears.
  const lo =
    Math.min(0, dx * (cols - 1)) + Math.min(0, dy * (rows - 1));
  const hi =
    Math.max(0, dx * (cols - 1)) + Math.max(0, dy * (rows - 1));
  const span = hi - lo || 1;
  const head = progress * (1 + soft);

  return (
    <DotGrid
      cols={cols}
      rows={rows}
      pitch={pitch}
      style={style}
      k={(col, row) => {
        // biased toward the top of the ladder: a cover has to actually cover
        const n = random(`${seed}-k-${col}-${row}`);
        return n > 0.55 ? 7 : n > 0.3 ? 5 : n > 0.14 ? 4 : 3;
      }}
      color={(col) => mixHex(colorA, colorB, col / Math.max(1, cols - 1))}
      scale={(col, row) => {
        const proj = (dx * col + dy * row - lo) / span;
        const jitter = (random(`${seed}-j-${col}-${row}`) - 0.5) * soft * 0.5;
        const t = interpolate(
          head - (proj + jitter),
          [0, soft],
          grow ? [0, 1] : [1, 0],
          { ...CLAMP, easing: FADE },
        );
        return t;
      }}
    />
  );
};
