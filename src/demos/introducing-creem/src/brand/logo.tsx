/**
 * ===========================================================================
 * The Creem logo — the real thing
 * ===========================================================================
 *
 * Path data lifted verbatim from `/new-branding/Logo/SVG/creem logo_black_full.svg`
 * (558 × 121, six paths: the mark, then C · R · E · E · M). Nothing here is
 * redrawn by eye and no proportion is reconfigured — the letters land exactly
 * where the real lockup puts them, which is why the wordmark is one <g> and not
 * five positioned glyphs.
 *
 * WHAT THE MARK IS, because the film's whole opening depends on it:
 *
 * Trace the outline and it is a downward triangle with a diagonal SLOT cut out
 * of its top-left, separating a thin bar from the main mass. Read as a diagram
 * it is a FUNNEL: one stream enters at the top-left, joins the body, and the
 * body narrows to a single point at the bottom. For a merchant of record —
 * money from a hundred countries in, one payout out — the mark is already the
 * product's block diagram, and the slot means the parts arrive separately.
 *
 * So the mark does not fade in and it does not scale in. It is revealed by a
 * front travelling down its own 45° axis: the inlet bar (top-left) first, then
 * the body, and the outlet point LAST. The funnel fills, then it rises off the
 * page. See `scenes/open.tsx`.
 */

import { INK } from "../theme";

/** viewBox of the full lockup, and of the mark on its own. */
export const LOCKUP_BOX = { w: 558, h: 121 } as const;
export const MARK_BOX = { w: 121, h: 121 } as const;

/**
 * The mark. One path — the slot is a hole in the same subpath, so it cannot be
 * split without redrawing, and redrawing it would stop being the logo.
 */
export const MARK_PATH =
  "M21.1102 11C23.1187 11.0001 24.9669 12.0982 25.9281 13.8619L50.2059 58.4106C51.5699 60.9134 54.7048 61.8368 57.2077 60.473C59.7108 59.109 60.6342 55.9742 59.2701 53.4712L40.5466 19.113C38.554 15.4566 41.2004 11 45.3645 11H102.806C106.885 11 109.539 15.2933 107.715 18.9416L64.0579 106.254C62.0356 110.298 56.2654 110.298 54.2431 106.254L10.5863 18.9416C8.76212 15.2933 11.4156 11 15.4946 11H21.1102Z";

/**
 * The five letters, in order. Kept as separate paths only so the wordmark can
 * open letter by letter; their coordinates are absolute within LOCKUP_BOX, so
 * they must never be individually translated.
 */
export const LETTER_PATHS = [
  // C
  "M168.999 23.8623C187.739 23.8623 205.01 30.549 210.555 47.9813C211.513 50.9909 209.059 53.8237 205.901 53.8237H191.756C189.381 53.8237 187.381 52.1729 186.465 49.9822C183.748 43.4871 178.507 39.7885 168.999 39.7885C155.562 39.7887 149.39 47.8513 149.39 60.0944C149.39 72.437 155.562 80.4994 168.999 80.4995C178.507 80.4995 183.748 76.8017 186.465 70.3067C187.381 68.1161 189.381 66.4652 191.756 66.4652H205.901C209.059 66.4652 211.513 69.298 210.555 72.3077C205.01 89.7397 187.738 96.4258 168.999 96.4258C146.305 96.4256 125.501 86.7706 125.501 60.0944C125.501 33.5178 146.305 23.8624 168.999 23.8623Z",
  // R
  "M264.334 25.2607C283.545 25.2607 294.097 34.1193 294.097 48.3531C294.097 56.5051 290.888 62.3997 285.343 66.3113C282.698 68.1774 281.484 71.7771 283.236 74.4996L293.686 90.7405C294.852 92.553 293.55 94.9375 291.395 94.9375H273.864C272.084 94.9374 270.431 94.0205 269.487 92.5119L258.386 74.7673C257.442 73.2586 255.788 72.3426 254.008 72.3426H243.519C240.667 72.3426 238.355 74.6542 238.355 77.5059V89.7742C238.355 92.6258 236.043 94.9375 233.191 94.9375H219.928C217.076 94.9375 214.765 92.6258 214.765 89.7742V30.4241C214.765 27.5723 217.076 25.2607 219.928 25.2607H264.334ZM243.519 41.3856C240.667 41.3856 238.355 43.6973 238.355 46.5489V51.2521C238.355 54.1039 240.667 56.4163 243.519 56.4164H260.95C267.918 56.4164 270.107 52.8323 270.107 48.3531C270.107 43.7745 267.221 41.3856 260.95 41.3856H243.519Z",
  // E
  "M361.834 25.2607C364.686 25.2607 366.998 27.5723 366.998 30.4241V36.2222C366.998 39.074 364.686 41.3856 361.834 41.3856H326.591C323.898 41.3856 321.714 43.5697 321.714 46.2634C321.714 48.957 323.898 51.1404 326.591 51.1404H361.798C364.649 51.1406 366.961 53.4522 366.961 56.3038V62.1019C366.961 64.9536 364.65 67.266 361.798 67.2661H326.878C324.026 67.2661 321.714 69.5777 321.714 72.4295V73.7478C321.714 76.5996 324.026 78.912 326.878 78.912H361.731C364.582 78.912 366.894 81.2236 366.894 84.0754V89.7742C366.894 92.6258 364.582 94.9375 361.731 94.9375H303.286C300.435 94.9373 298.123 92.6257 298.123 89.7742V30.4241C298.123 27.5725 300.435 25.261 303.286 25.2607H361.834Z",
  // E
  "M440.873 30.4241C440.873 27.5723 438.561 25.2607 435.709 25.2607H377.161C374.31 25.261 371.998 27.5725 371.998 30.4241V89.7742C371.998 92.6257 374.31 94.9373 377.161 94.9375H435.606C438.457 94.9375 440.769 92.6258 440.769 89.7742V84.0754C440.769 81.2236 438.457 78.912 435.606 78.912H400.753C397.901 78.912 395.589 76.5996 395.589 73.7478V72.4295C395.589 69.5777 397.901 67.2661 400.753 67.2661H435.673C438.525 67.266 440.836 64.9536 440.836 62.1019V56.3038C440.836 53.4522 438.524 51.1406 435.673 51.1404H400.466C397.773 51.1404 395.589 48.957 395.589 46.2634C395.589 43.5697 397.773 41.3856 400.466 41.3856H435.709C438.561 41.3856 440.873 39.074 440.873 36.2222V30.4241Z",
  // M
  "M481.537 28.69C480.804 26.6337 478.856 25.2609 476.673 25.2607H451.037C448.186 25.2607 445.873 27.5724 445.873 30.4241V89.7742C445.873 92.6259 448.186 94.9375 451.037 94.9375H464.3C467.152 94.9375 469.464 92.626 469.465 89.7742V78.5397C469.465 72.7765 477.476 71.3449 479.472 76.7515L484.94 91.5624C485.689 93.5906 487.623 94.9375 489.785 94.9375H503.492C505.654 94.9375 507.587 93.5906 508.336 91.5624L513.804 76.7515C515.8 71.3449 523.811 72.7765 523.812 78.5397V89.7742C523.812 92.6259 526.124 94.9375 528.976 94.9375H542.239C545.091 94.9375 547.402 92.6259 547.402 89.7742V30.4241C547.402 27.5724 545.091 25.2607 542.239 25.2607H516.603C514.42 25.2609 512.473 26.6337 511.739 28.69L501.502 57.4066C499.872 61.9792 493.404 61.9791 491.774 57.4066L481.537 28.69Z",
] as const;

type MarkProps = {
  /** rendered height in px; width follows the box ratio */
  size: number;
  color?: string;
  /**
   * 0 → nothing drawn, 1 → whole mark. The reveal front is perpendicular to
   * the brand's 45° depth axis, so the inlet bar appears first and the outlet
   * point last. `undefined` means fully drawn with no clip at all — a clip
   * doing nothing is still a composited layer.
   */
  fill?: number;
  id?: string;
};

/**
 * The mark, optionally mid-reveal.
 *
 * The clip is a rotated rect rather than a `clipPath: inset()` on the DOM node
 * because the front has to run at 45°, and because an SVG clipPath rides the
 * viewBox — it stays put when the mark itself is transformed by a parent.
 */
export const Mark: React.FC<MarkProps> = ({
  size,
  color = INK,
  fill,
  id = "mk",
}) => {
  const w = (size * MARK_BOX.w) / MARK_BOX.h;
  const drawing = fill !== undefined && fill < 0.999;

  // The front travels along (1,1)/√2. Its extent has to cover the mark's whole
  // projection onto that axis — for a 121-unit box that is 121·√2 ≈ 171 — plus
  // slack so the rect's corners never clip a rounded terminal.
  const span = MARK_BOX.w * Math.SQRT2 + 40;
  const front = (fill ?? 1) * span;

  return (
    <svg
      width={w}
      height={size}
      viewBox={`0 0 ${MARK_BOX.w} ${MARK_BOX.h}`}
      style={{ display: "block", overflow: "visible" }}
    >
      {drawing ? (
        <defs>
          <clipPath id={`${id}-clip`}>
            {/* a half-plane whose edge is perpendicular to the depth axis,
                anchored so progress 0 sits just off the mark's top-left */}
            <rect
              x={-span}
              y={-span / 2}
              width={span + front}
              height={span * 2}
              transform="rotate(-45 0 0)"
            />
          </clipPath>
        </defs>
      ) : null}
      <path
        d={MARK_PATH}
        fill={color}
        clipPath={drawing ? `url(#${id}-clip)` : undefined}
      />
    </svg>
  );
};

type LockupProps = {
  /** rendered height of the LOCKUP box in px */
  size: number;
  color?: string;
  /**
   * How much of the wordmark is open, 0–1. The letters reveal by a horizontal
   * clip that grows from the mark outward — the same gesture as the real site's
   * nav, where the mark is always present and the word follows it.
   *
   * The mark itself is always whole here; a half-drawn mark belongs to the
   * opening beat, not to a lockup.
   */
  word?: number;
  id?: string;
};

/**
 * Mark + wordmark, at the real lockup's proportions.
 *
 * Symbol height, not cap height, is what matches across a lockup — so the
 * whole thing is one viewBox and `size` is the SYMBOL's height. Letters land
 * where the file puts them.
 */
export const Lockup: React.FC<LockupProps> = ({
  size,
  color = INK,
  word = 1,
  id = "lk",
}) => {
  const scale = size / LOCKUP_BOX.h;
  const opening = word < 0.999;

  // The wordmark starts at x≈125 (the C) and ends at x≈547 (the M).
  const WORD_X0 = 122;
  const WORD_X1 = 550;

  return (
    <svg
      width={LOCKUP_BOX.w * scale}
      height={LOCKUP_BOX.h * scale}
      viewBox={`0 0 ${LOCKUP_BOX.w} ${LOCKUP_BOX.h}`}
      style={{ display: "block", overflow: "visible" }}
    >
      {opening ? (
        <defs>
          <clipPath id={`${id}-word`}>
            <rect
              x={WORD_X0}
              y={0}
              width={(WORD_X1 - WORD_X0) * word}
              height={LOCKUP_BOX.h}
            />
          </clipPath>
        </defs>
      ) : null}
      <path d={MARK_PATH} fill={color} />
      <g clipPath={opening ? `url(#${id}-word)` : undefined}>
        {LETTER_PATHS.map((d, i) => (
          <path d={d} fill={color} key={i} />
        ))}
      </g>
    </svg>
  );
};
