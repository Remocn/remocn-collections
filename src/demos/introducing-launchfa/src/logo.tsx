import React from "react";

import { DISC, PAPER, SANS } from "./theme";

/**
 * ===========================================================================
 * The LaunchFast mark
 * ===========================================================================
 *
 * Traced from their own favicon (`purple-icon.png`, 256x256) rather than
 * redrawn by eye: the alpha channel was thresholded, connected components
 * labelled, each component's boundary walked with a Moore trace and simplified
 * with Douglas-Peucker. So the outlines below are the real silhouette to within
 * ~1.5px at 256, not an impression of it.
 *
 * What the trace turned up is the reason this film moves the way it does. The
 * mark is FOUR shapes, not one:
 *
 *   - a rocket, filling most of the disc, and
 *   - three separate speed streaks trailing off its lower left.
 *
 * Every scanline of every streak steps exactly -1px in x per +1px in y, i.e.
 * they are 45-degree slashes. The logo is not a static object with a decorative
 * flourish — it is an object plus its own motion blur, and the direction of
 * that blur is 45 degrees down-left. That angle is `AXIS_DEG` in theme.ts and
 * every wipe, slab and travel vector in the cut is parallel or perpendicular to
 * it. The brand had a motion language already; it just wasn't animated yet.
 *
 * Because the streaks are separate components, the assembly writes itself: the
 * rocket lands first and the streaks arrive after it as follow-through, on a
 * looser curve. That is the mark's own anatomy, not a transition applied to it.
 */

/** the disc is a true circle — r=128 at (128,128) in the 256 box */
const VB = 256;

const BOLT =
  "M 176 58 L 191 58 L 196 63 L 195 92 L 192 106 L 184 120 L 159 145 L 161 162 L 158 169 L 138 188 L 130 191 L 118 169 L 115 167 L 112 171 L 107 172 L 83 149 L 82 145 L 87 138 L 65 127 L 63 121 L 86 96 L 91 94 L 109 95 L 141 66 L 159 60 Z";

/**
 * The streaks, ordered the way they should animate: furthest-out first, so the
 * trail reads as something the rocket shed on its way in rather than three
 * unrelated marks appearing.
 */
const STREAKS = [
  "M 71 152 L 75 152 L 77 154 L 76 160 L 67 169 L 61 171 L 58 167 L 59 163 Z",
  "M 86 164 L 90 167 L 89 172 L 73 188 L 68 189 L 65 186 L 65 183 L 83 165 Z",
  "M 96 177 L 100 177 L 102 179 L 103 181 L 102 184 L 90 196 L 85 195 L 84 189 Z",
];

export type MarkProps = {
  size: number;
  /** 0..1 — the disc's iris. 1 is a full disc. */
  disc?: number;
  /** 0..1 — stroke-draws the rocket outline */
  draw?: number;
  /** 0..1 — floods the rocket's fill in behind the drawn outline */
  fill?: number;
  /** per-streak 0..1 opacity/offset, in the array order above */
  streaks?: readonly [number, number, number];
  /** paints the glyph in this colour (the disc stays DISC) */
  glyph?: string;
  discColor?: string;
  style?: React.CSSProperties;
};

export const LaunchFastMark: React.FC<MarkProps> = ({
  size,
  disc = 1,
  draw = 1,
  fill = 1,
  streaks = [1, 1, 1],
  glyph = PAPER,
  discColor = DISC,
  style,
}) => (
  <svg
    viewBox={`0 0 ${VB} ${VB}`}
    width={size}
    height={size}
    style={{ display: "block", overflow: "visible", ...style }}
  >
    <circle cx={128} cy={128} r={128 * disc} fill={discColor} />
    {/* clipped to the disc so a mid-iris frame never shows the rocket hanging
        outside its own container */}
    <clipPath id="lf-disc">
      <circle cx={128} cy={128} r={128 * disc} />
    </clipPath>
    <g clipPath="url(#lf-disc)">
      <path
        d={BOLT}
        pathLength={1}
        fill={glyph}
        fillOpacity={fill}
        stroke={glyph}
        strokeWidth={2.5}
        strokeLinejoin="round"
        strokeDasharray={1}
        strokeDashoffset={1 - draw}
      />
      {STREAKS.map((d, i) => {
        const t = streaks[i] ?? 1;
        // the streaks slide IN along their own 45deg axis — they travel down-left
        // to their resting place, so at t=0 they sit up-right of it, i.e. exactly
        // where the rocket just was. They are its exhaust.
        const off = (1 - t) * 26;
        return (
          <path
            key={d}
            d={d}
            fill={glyph}
            opacity={t}
            transform={`translate(${off} ${-off})`}
          />
        );
      })}
    </g>
  </svg>
);

/**
 * The header lockup, at the site's own proportions.
 *
 * Measured off their markup: the icon is `size-5` (20px) and the wordmark is
 * `text-base font-semibold tracking-tight`, i.e. 16px Inter 600 at -0.025em,
 * with a `gap-2` (8px) between them. So the wordmark's cap height is a little
 * under the icon's box and the gap is 0.4x the icon — those two ratios are what
 * make it read as theirs, and they are held here rather than re-optimised.
 */
export const LaunchFastLockup: React.FC<{
  /** the icon's box, which is what `size` means on the site too */
  size: number;
  color?: string;
  discColor?: string;
  glyph?: string;
  markProps?: Omit<MarkProps, "size">;
  style?: React.CSSProperties;
}> = ({ size, color = "#0a0a0a", discColor, glyph, markProps, style }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: size * 0.4,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    <LaunchFastMark
      size={size}
      discColor={discColor}
      glyph={glyph}
      {...markProps}
    />
    <span
      style={{
        fontFamily: SANS,
        fontWeight: 600,
        fontSize: size * 0.8,
        letterSpacing: "-0.025em",
        lineHeight: 1,
        color,
      }}
    >
      LaunchFast
    </span>
  </div>
);

// ---------------------------------------------------------------------------
// The remocn R, for the outro lockup. Same asset the sibling sponsor spots use.
// ---------------------------------------------------------------------------

const R_VIEWBOX = "0 0 124.06 134.26";
const R_RATIO = 124.06 / 134.26;
const R_PATH =
  "M 0.01 0.81 C 0.01 1.73, 0.36 2.79, 1.09 4.13 C 4.91 11.04, 13.45 17.16, 21.7 18.9 C 22.94 19.16, 23.18 19.16, 51.39 19.27 C 76.07 19.36, 80.02 19.4, 81.32 19.57 C 89.89 20.69, 96.2 24.68, 99.38 31.01 C 103.19 38.56, 102.53 50.1, 97.91 57.07 C 94.66 61.96, 89.68 64.99, 83.26 66 C 82.81 66.07, 70.18 66.83, 55.2 67.69 C 24.82 69.43, 27.03 69.23, 24.18 70.4 C 19.9 72.15, 14.84 75.7, 10.65 79.89 C 4.86 85.68, 1.3 91.91, 0.25 98.13 C 0.12 98.85, 0.08 103.13, 0.04 116.66 L 0 134.26 9.5 134.26 L 19 134.26 19.05 119.41 C 19.1 103.27, 19.08 103.82, 19.82 101.04 C 21.79 93.65, 27.86 88.75, 36.45 87.63 C 37.23 87.53, 39.41 87.5, 43.57 87.53 C 50.12 87.59, 50.75 87.65, 53.22 88.45 C 56.61 89.56, 59.67 91.86, 62.02 95.07 C 62.52 95.76, 69.35 103.85, 77.2 113.07 C 85.04 122.28, 91.63 130.04, 91.85 130.32 C 92.07 130.59, 92.5 131.34, 92.82 131.97 C 93.52 133.35, 94.11 133.93, 95.06 134.13 C 95.5 134.23, 98.97 134.26, 106.36 134.23 L 117.01 134.19 100.82 113.07 C 91.91 101.45, 84.52 91.78, 84.39 91.57 C 83.36 89.89, 83.66 87.53, 85.09 86 C 85.79 85.25, 86.36 84.94, 88.07 84.38 C 96.18 81.72, 104.15 76.62, 109.97 70.36 C 120.59 58.93, 124.06 44.32, 119.44 30.43 C 114.59 15.81, 101.93 4.02, 87.64 0.83 C 83.93 0.01, 88.09 0.08, 41.85 0.04 L 0.01 0 0.01 0.81 Z";

export const R_MARK_RATIO = R_RATIO;

export const RemocnMark: React.FC<{
  size: number;
  draw?: number;
  fill?: number;
  color?: string;
}> = ({ size, draw = 1, fill = 1, color = PAPER }) => (
  <svg
    viewBox={R_VIEWBOX}
    width={size * R_RATIO}
    height={size}
    style={{ display: "block", color, overflow: "visible" }}
  >
    <path
      d={R_PATH}
      pathLength={1}
      fill="currentColor"
      fillOpacity={fill}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinejoin="round"
      strokeDasharray={1}
      strokeDashoffset={1 - draw}
    />
  </svg>
);
