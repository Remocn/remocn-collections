import { LOCKUP_PATHS, LOCKUP_VIEW_BOX, MARK_PATHS, MARK_VIEW_BOX } from "./logo-paths";

/**
 * The mark on its own — a stepped E built out of interlocking block tiles.
 * That geometry is the whole reason this film looks the way it does: efferd
 * sells blocks, and its logo is blocks that snap into each other.
 */
export function EfferdMark({
  size = 96,
  color = "currentColor",
  style,
}: {
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      fill={color}
      height={size}
      style={style}
      viewBox={MARK_VIEW_BOX}
      width={size}
    >
      {MARK_PATHS.map((d) => (
        <path d={d} key={d.slice(0, 24)} />
      ))}
    </svg>
  );
}

/**
 * Path indices inside LOCKUP_PATHS. The array is not in reading order — these
 * were resolved by measuring each path's x-extent inside the 114-unit box.
 */
const MARK_IN_LOCKUP = [0, 1];
/** e f f e r d, left to right. */
const LETTERS_IN_LOCKUP = [2, 7, 3, 4, 5, 6];

/** x where the letters begin in the 114-unit box (the first `e` starts at 25.65,
 *  overlapping the mark's stair, which ends at 29.47 — they interlock). */
export const LOCKUP_LETTERS_X = 25.65;
export const LOCKUP_WIDTH = 114;
export const LOCKUP_HEIGHT = 24;

/**
 * Mark + wordmark. `letterReveal` (0→1) wipes the letters in from the mark
 * outward; at 1 the lockup is exactly efferd's own logo, untouched. The mark
 * never moves — the letters are what open, which is what the real geometry
 * wants, since the mark is byte-identical in both files.
 */
export function EfferdLockup({
  height = 48,
  color = "currentColor",
  letterReveal = 1,
  style,
}: {
  height?: number;
  color?: string;
  letterReveal?: number;
  style?: React.CSSProperties;
}) {
  const width = (height / LOCKUP_HEIGHT) * LOCKUP_WIDTH;
  const revealX =
    LOCKUP_LETTERS_X + (LOCKUP_WIDTH - LOCKUP_LETTERS_X) * letterReveal;

  return (
    <svg
      fill={color}
      height={height}
      style={style}
      viewBox={`0 0 ${LOCKUP_WIDTH} ${LOCKUP_HEIGHT}`}
      width={width}
    >
      <defs>
        <clipPath id="efferd-letters">
          <rect height={LOCKUP_HEIGHT} width={revealX} x={0} y={0} />
        </clipPath>
      </defs>
      {MARK_IN_LOCKUP.map((i) => (
        <path d={LOCKUP_PATHS[i]} key={i} />
      ))}
      <g clipPath="url(#efferd-letters)">
        {LETTERS_IN_LOCKUP.map((i) => (
          <path d={LOCKUP_PATHS[i]} key={i} />
        ))}
      </g>
    </svg>
  );
}
