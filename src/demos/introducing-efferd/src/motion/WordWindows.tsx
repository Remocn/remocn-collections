import type { CSSProperties, ReactNode } from "react";
import { backOut, progress } from "./ease";
import { LAND, useTileClock } from "./tile-clock";

/** 0.045 s at 30 fps. */
export const WORD_STAGGER = 1.35;
/** 0.06 s at 30 fps — the first word is already climbing before the card lands. */
export const WORD_LEAD = 1.8;
const WORD_DURATION = 15;

/**
 * The pass-two device, verbatim: the headline splits into words at runtime,
 * each word masked and pushed up through its own window on back.out(1.7),
 * staggered 0.045 s, starting 0.06 s before the card lands.
 *
 * Notes that are not decoration:
 * - the gap between words is `marginRight`, never a space character — a
 *   trailing space inside a `white-space: pre` inline-block does not collapse;
 * - `textIndent: 0` on every span, because text-indent inherits and an
 *   inline-block is a block container;
 * - `willChange: transform` plus a `--scale=2` render is what keeps a Y travel
 *   off the pixel-snap grid. See motion.md.
 */
export function WordWindows({
  text,
  /** Absolute local frame the first word starts. Defaults to the card's landing. */
  at,
  style,
  wordStyle,
  lineHeight = 1.3,
  gap = 0.28,
  stagger = WORD_STAGGER,
  emphasis,
}: {
  text: string;
  at?: number;
  style?: CSSProperties;
  wordStyle?: CSSProperties;
  lineHeight?: number;
  /** Word gap in em. */
  gap?: number;
  stagger?: number;
  /** Words rendered with a heavier weight, the way efferd bolds its own. */
  emphasis?: Record<string, CSSProperties>;
}) {
  const { f } = useTileClock();
  /**
   * "starting 0.06 s before the card lands" — before the card LANDS, not
   * before the tile begins. Defaulting to `-WORD_LEAD` ran the whole push-up
   * during the whip, underneath a content layer still at zero opacity: the
   * signature device of the brief, played entirely behind a fade.
   */
  const start = at ?? LAND - WORD_LEAD;
  const words = text.split(" ");

  return (
    <span
      style={{
        display: "block",
        lineHeight,
        textIndent: 0,
        ...style,
      }}
    >
      {words.map((word, i) => {
        const from = start + stagger * i;
        const t = progress(f, from, from + WORD_DURATION);
        const shift = (1 - backOut(t)) * 100;

        return (
          <span
            key={`${word}-${i}`}
            style={{
              display: "inline-block",
              height: `${lineHeight}em`,
              marginRight: i === words.length - 1 ? 0 : `${gap}em`,
              overflow: "hidden",
              textIndent: 0,
              verticalAlign: "bottom",
            }}
          >
            <span
              style={{
                display: "block",
                textIndent: 0,
                transform: `translateY(${shift}%)`,
                willChange: "transform",
                ...wordStyle,
                ...emphasis?.[word],
              }}
            >
              {word}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * The same window, for a single run that must not be split — a price, a label,
 * an inline lockup. Takes children so it can carry markup.
 */
export function Window({
  at,
  children,
  /**
   * The window's height in PIXELS, not em. It has to be, because the run
   * inside is often larger than the wrapper's own font size — a $7.99 at 60px
   * inside a 26px `$ … /month` row clips to nothing if the box is sized in em.
   */
  height,
  style,
}: {
  at: number;
  children: ReactNode;
  height: number;
  style?: CSSProperties;
}) {
  const { f } = useTileClock();
  const t = progress(f, at, at + WORD_DURATION);
  const shift = (1 - backOut(t)) * 100;

  return (
    <span
      style={{
        display: "inline-block",
        height,
        overflow: "hidden",
        verticalAlign: "bottom",
        ...style,
      }}
    >
      <span
        style={{
          display: "block",
          transform: `translateY(${shift}%)`,
          willChange: "transform",
        }}
      >
        {children}
      </span>
    </span>
  );
}
