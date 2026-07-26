import React from "react";
import { GREEN_MARK, DATABRICKS } from "./theme";

/**
 * Neon's real marks, lifted verbatim from the inline SVG neon.com renders in
 * its own header (the `.dark` variant — mark `#34d59a`, wordmark `#fff`, on a
 * `0 0 100 28` viewBox). Nothing here is redrawn or traced.
 */

/** the mark alone, on its own 0 0 27.542 28 box */
export const MARK_PATH =
  "M27.542.008V28l-10.747-9.508v9.323H0V0zM3.376 24.439H13.42V11.084l10.747 9.508V3.382l-20.79-.005z";

/** the four letters of NEON as one compound path, on the 0 0 100 28 box */
export const WORDMARK_PATH =
  "m49.97 23.124-10.745-9.51v9.323h-3.38V6.201l10.746 9.51V6.387h3.38zm3.722-.187V6.387h10.116V9.72h-6.736v3.264h5.338v3.263h-5.338v3.357h6.736v3.333zm20.58.187a8.446 8.446 0 0 1-8.461-8.462 8.446 8.446 0 0 1 8.46-8.461 8.446 8.446 0 0 1 8.462 8.461 8.446 8.446 0 0 1-8.461 8.462m0-3.264c2.89 0 5.058-2.33 5.058-5.198 0-2.867-2.168-5.198-5.058-5.198s-5.058 2.331-5.058 5.198 2.168 5.198 5.058 5.198m24.888 3.264-10.746-9.51v9.323h-3.38V6.201l10.746 9.51V6.387h3.38z";

/**
 * Where each glyph of the compound path starts and ends in viewBox units,
 * read off the path's own subpath origins (N 35.845→49.97, E 53.692→63.808,
 * O is the r=8.462 circle centred at 74.272, N 85.03→99.16). Used to clip the
 * one path into four so the letters can arrive on their own delays.
 */
export const LETTER_BANDS: [number, number][] = [
  [34.6, 51.7],
  [51.7, 64.8],
  [64.8, 83.9],
  [83.9, 100.4],
];

export const MARK_ASPECT = 27.542 / 28;
export const LOCKUP_ASPECT = 100 / 28;

/**
 * The mark restated in Neon's own dot lattice.
 *
 * Not drawn by hand: MARK_PATH was rasterised through Path2D with the
 * even-odd fill rule on a 13×13 grid at 6×6 supersampling, and the per-cell
 * coverage quantised to the {2,3,4,5,7} ladder that Neon's own icon SVGs use.
 * The lattice and the path therefore describe the same geometry, which is what
 * lets the cut hard-cut between the dot build and the real mark without a
 * shape change.
 *
 * 13×13 and not 9×9: the mark is a square frame whose counter holds the N's
 * diagonal, and at 9 cells the diagonal collapses into the frame and the glyph
 * stops being legible as a letter.
 */
export const MARK_DOTS: string[] = [
  "7777777777777",
  "7544444444457",
  "7500000000057",
  "7500000000057",
  "7500000000057",
  "7500003000057",
  "7500005500057",
  "7500005772057",
  "7500005777257",
  "7500005727777",
  "7500005700577",
  "7755557700057",
  "5555555500004",
]

// ---------------------------------------------------------------------------

export const NeonMark: React.FC<{
  size: number;
  color?: string;
  /** 0 → nothing, 1 → the solid mark. Below `drawnAt` it renders as a stroke. */
  progress?: number;
  /** fraction of `progress` spent drawing the outline before the fill arrives */
  drawnAt?: number;
  opacity?: number;
  style?: React.CSSProperties;
}> = ({
  size,
  color = GREEN_MARK,
  progress = 1,
  drawnAt = 0.55,
  opacity = 1,
  style,
}) => {
  const p = Math.max(0, Math.min(1, progress));
  // the outline draws first, then the fill floods in behind it — two curves,
  // two lengths, one element
  const draw = Math.min(1, p / drawnAt);
  const fill = p <= drawnAt ? 0 : (p - drawnAt) / (1 - drawnAt);
  const LEN = 150; // generous over-estimate of the path length; dasharray clamps

  return (
    <svg
      width={size * MARK_ASPECT}
      height={size}
      viewBox="0 0 27.542 28"
      fill="none"
      style={{ display: "block", opacity, overflow: "visible", ...style }}
    >
      <path d={MARK_PATH} fill={color} fillOpacity={fill} />
      {fill < 1 ? (
        <path
          d={MARK_PATH}
          fill="none"
          stroke={color}
          strokeWidth={0.9}
          strokeLinecap="round"
          strokeDasharray={LEN}
          strokeDashoffset={LEN * (1 - draw)}
          opacity={1 - fill * 0.7}
        />
      ) : null}
    </svg>
  );
};

/**
 * The full `[mark] NEON` lockup. `letter` is a per-index 0→1 reveal so the
 * four glyphs can land on a compressing stagger while the mark settles on its
 * own, longer curve.
 */
export const NeonLockup: React.FC<{
  /** height of the mark in px; the lockup is 100/28 × this wide */
  size: number;
  markProgress?: number;
  letter?: (i: number) => number;
  markColor?: string;
  wordColor?: string;
  opacity?: number;
  style?: React.CSSProperties;
}> = ({
  size,
  markProgress = 1,
  letter = () => 1,
  markColor = GREEN_MARK,
  wordColor = "#ffffff",
  opacity = 1,
  style,
}) => {
  const uid = React.useId().replace(/[:]/g, "");
  const p = Math.max(0, Math.min(1, markProgress));
  const draw = Math.min(1, p / 0.55);
  const fill = p <= 0.55 ? 0 : (p - 0.55) / 0.45;
  const LEN = 150;

  return (
    <svg
      width={size * LOCKUP_ASPECT}
      height={size}
      viewBox="0 0 100 28"
      fill="none"
      style={{ display: "block", opacity, overflow: "visible", ...style }}
    >
      <defs>
        {LETTER_BANDS.map(([x0, x1], i) => {
          const t = Math.max(0, Math.min(1, letter(i)));
          return (
            <clipPath key={i} id={`${uid}-l${i}`}>
              {/* each glyph is unmasked from its own baseline upward, so the
                  letters rise out of the lockup rather than fading on it */}
              <rect
                x={x0}
                y={28 - 28 * t}
                width={x1 - x0}
                height={28 * t}
              />
            </clipPath>
          );
        })}
      </defs>

      <path d={MARK_PATH} fill={markColor} fillOpacity={fill} />
      {fill < 1 ? (
        <path
          d={MARK_PATH}
          fill="none"
          stroke={markColor}
          strokeWidth={0.9}
          strokeLinecap="round"
          strokeDasharray={LEN}
          strokeDashoffset={LEN * (1 - draw)}
          opacity={1 - fill * 0.7}
        />
      ) : null}

      {LETTER_BANDS.map((_, i) => (
        <g key={i} clipPath={`url(#${uid}-l${i})`}>
          <path d={WORDMARK_PATH} fill={wordColor} />
        </g>
      ))}
    </svg>
  );
};

/** Databricks' mark, verbatim from the SVG neon.com serves in its hero line */
export const DatabricksMark: React.FC<{
  size: number;
  color?: string;
  opacity?: number;
}> = ({ size, color = DATABRICKS, opacity = 1 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    style={{ display: "block", opacity }}
  >
    <path
      d="M31.2332 23.6952V18.0571L30.6246 17.6762L16.0179 25.6762L2.17202 18.0571V14.781L16.0179 22.3238L31.3093 14.019V8.45714L30.7007 8.07619L16.0179 16.1524L2.70455 8.8381L16.0179 1.52381L26.7447 7.39048L27.5816 6.93333V6.32381L16.0179 0L0.726562 8.30476V9.14286L16.0179 17.5238L29.8639 9.90476V13.2571L16.0179 20.8762L1.33517 12.8L0.726562 13.181V18.819L16.0179 27.1238L29.8639 19.581V22.8571L16.0179 30.4762L1.33517 22.4762L0.726562 22.8571V23.6952L16.0179 32L31.2332 23.6952Z"
      fill={color}
    />
  </svg>
);
