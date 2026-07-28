import React from "react";

import { INK, PAPER, SANS } from "./theme";

/**
 * ===========================================================================
 * The LaunchFast mark
 * ===========================================================================
 *
 * Traced from their own favicon (`purple-icon.png`, 256x256) rather than
 * redrawn by eye: the alpha channel was thresholded, connected components
 * labelled, each component's boundary walked with a Moore trace and simplified
 * with Douglas-Peucker. The outlines below are the real silhouette to within
 * ~1.5px at 256, not an impression of it.
 *
 * What the trace turned up is the reason this film moves the way it does. The
 * mark is FOUR shapes, not one:
 *
 *   - a rocket, filling most of the disc, and
 *   - three separate speed streaks trailing off its lower left.
 *
 * Every scanline of every streak steps exactly -1px in x per +1px in y: they
 * are 45-degree slashes. The logo is an object plus its own motion blur, and
 * the direction of that blur is the film's launch axis (`AXIS_DEG`).
 *
 * Because the streaks are separate components, the assembly writes itself. The
 * rocket lands first; the streaks arrive after it, from where it just was, on a
 * looser spring. That is follow-through by anatomy rather than by effect — and
 * it is why `streaks` is a per-streak array here instead of one opacity.
 */

const VB = 256;

const ROCKET =
  "M 176 58 L 191 58 L 196 63 L 195 92 L 192 106 L 184 120 L 159 145 L 161 162 L 158 169 L 138 188 L 130 191 L 118 169 L 115 167 L 112 171 L 107 172 L 83 149 L 82 145 L 87 138 L 65 127 L 63 121 L 86 96 L 91 94 L 109 95 L 141 66 L 159 60 Z";

/**
 * The three streaks, furthest-out first, so the trail reads as shed rather than
 * drawn. They are also the film's exhaust: the reveal drives `streaks` with a
 * sine per shape rather than spawning particles, because the mark already has
 * exactly the three shapes an exhaust needs.
 */
const STREAKS = [
  "M 71 152 L 75 152 L 77 154 L 76 160 L 67 169 L 61 171 L 58 167 L 59 163 Z",
  "M 86 164 L 90 167 L 89 172 L 73 188 L 68 189 L 65 186 L 65 183 L 83 165 Z",
  "M 96 177 L 100 177 L 102 179 L 103 181 L 102 184 L 90 196 L 85 195 L 84 189 Z",
];

/**
 * The porthole.
 *
 * Not in the traced favicon — LaunchFast's mark is a solid silhouette. It is
 * added here deliberately, and it is the one place this film departs from the
 * real asset. Worth knowing if the mark is ever compared side by side with
 * theirs.
 *
 * It is a HOLE, not a drawn ring: the circle is painted in whatever is behind
 * the glyph, so at the mark's own scale it reads as the ground showing through
 * rather than as a second mark sitting on top. That is why `windowColor`
 * defaults to `discColor` and why a `discless` caller has to say what its
 * ground is — a window painted the wrong colour is just a dot.
 *
 * Placed at 45% of the way down the body from the nose, which is where a
 * porthole sits on a rocket and, conveniently, on the mark's own axis.
 */
const WINDOW = { cx: 157, cy: 113, r: 15.5 };

export type MarkProps = {
  size: number;
  /** 0..1 — the disc's iris. 1 is a full disc. */
  disc?: number;
  /** 0..1 — stroke-draws the rocket outline */
  draw?: number;
  /** 0..1 — floods the rocket's fill in behind the drawn outline */
  fill?: number;
  /** per-streak 0..1, in the array order above — the follow-through handle */
  streaks?: readonly [number, number, number];
  glyph?: string;
  discColor?: string;
  /** what shows THROUGH the porthole — the ground behind the glyph */
  windowColor?: string;
  /** hides the disc entirely, leaving the glyph on the field */
  discless?: boolean;
  style?: React.CSSProperties;
};

let uid = 0;

export const LaunchFastMark: React.FC<MarkProps> = ({
  size,
  disc = 1,
  draw = 1,
  fill = 1,
  streaks = [1, 1, 1],
  glyph = PAPER,
  discColor = INK,
  windowColor,
  discless = false,
  style,
}) => {
  const clipId = React.useMemo(() => `lf-disc-${(uid += 1)}`, []);
  return (
    <svg
      viewBox={`0 0 ${VB} ${VB}`}
      width={size}
      height={size}
      style={{ display: "block", overflow: "visible", ...style }}
    >
      {!discless ? (
        <circle cx={128} cy={128} r={128 * disc} fill={discColor} />
      ) : null}
      {/* clipped to the disc so a mid-iris frame never shows the rocket
          hanging outside its own container */}
      <clipPath id={clipId}>
        <circle cx={128} cy={128} r={discless ? 999 : 128 * disc} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <path
          d={ROCKET}
          pathLength={1}
          fill={glyph}
          fillOpacity={fill}
          stroke={glyph}
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeDasharray={1}
          strokeDashoffset={1 - draw}
        />
        {/* punched once the body has something to punch through — while the
            outline is still stroking on there is no fill for a hole to sit in */}
        <circle
          cx={WINDOW.cx}
          cy={WINDOW.cy}
          r={WINDOW.r}
          fill={windowColor ?? discColor}
          opacity={fill}
        />
        {STREAKS.map((d, i) => {
          const t = streaks[i] ?? 1;
          // The streaks slide in ALONG their own axis: at t=0 they sit
          // up-and-right of their resting place, i.e. exactly where the rocket
          // just was. They are its exhaust, so they must arrive from it.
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
};

/**
 * The header lockup at the site's own proportions: their icon is `size-5`
 * (20px), the wordmark `text-base font-semibold` (16px Inter 600), and the gap
 * is `gap-2` (8px). Those two ratios — wordmark at 0.8x the icon box, gap at
 * 0.4x — are what make it read as theirs, so they are held rather than
 * re-optimised.
 */
export const LaunchFastLockup: React.FC<{
  size: number;
  color?: string;
  discColor?: string;
  glyph?: string;
  /** 0..1 — slides the wordmark out from behind the mark */
  word?: number;
  markProps?: Omit<MarkProps, "size">;
  style?: React.CSSProperties;
}> = ({
  size,
  color = INK,
  discColor,
  glyph,
  word = 1,
  markProps,
  style,
}) => (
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
        lineHeight: 1,
        color,
        opacity: word,
        // clipped from the left so the wordmark uncovers rather than fades in
        clipPath: `inset(-30% 0% -30% ${(1 - word) * 100}%)`,
      }}
    >
      LaunchFast
    </span>
  </div>
);
