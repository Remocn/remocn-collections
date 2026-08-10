/**
 * Type that lives in the world.
 *
 * The remocn text components centre themselves in their parent, which is right
 * for a title card and wrong for a headline that has to sit at a specific
 * measure on a specific page. These are the world-native equivalents, built on
 * the same grammar as `motion.ts`: ONE translateX on the whole run, the stagger
 * living purely in per-word opacity, and a blur that resolves faster than the
 * travel does.
 *
 * Why X and never Y: browsers snap glyph baselines to whole device pixels while
 * keeping horizontal advances sub-pixel, so a 34px vertical travel ticks up the
 * screen in visible steps and the identical horizontal one is glass-smooth.
 */

import { useCurrentFrame } from "remotion";

import { runIn, runOut, winE, wordIn } from "./motion";

type RunProps = {
  /** Absolute frame the run resolves at. */
  from: number;
  /** Absolute frame it dissolves at; omit to hold. */
  until?: number;
  dist?: number;
  dur?: number;
  blur?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

/**
 * A block of type that resolves in place and, optionally, dissolves back.
 *
 * Wrap anything: a headline, a card, a row of numerals. The blur is what ties
 * it to the field — a word arriving here goes through the same soft-to-sharp
 * that a ribbon does when the amplitude drops, so ink and field share one idea
 * of what "resolving" looks like.
 */
export const Run: React.FC<RunProps> = ({
  from,
  until,
  dist = 30,
  dur = 15,
  blur = 5,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const enter = runIn(frame, from, { dist, dur, blur });
  const exit = until != null ? runOut(frame, until) : null;

  const x = enter.x + (exit?.x ?? 0);
  const b = enter.blur + (exit?.blur ?? 0);
  const o = (exit?.opacity ?? 1) * winE(frame, from, from + 4);

  return (
    <div
      style={{
        transform: x === 0 ? undefined : `translateX(${x.toFixed(2)}px)`,
        filter: b > 0.05 ? `blur(${b.toFixed(2)}px)` : undefined,
        opacity: o,
        willChange: "transform, filter, opacity",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

type WordsProps = {
  text: string;
  from: number;
  until?: number;
  step?: number;
  dist?: number;
  style?: React.CSSProperties;
  /** Words to paint in the accent, by index. */
  accent?: { at: number[]; color: string };
};

/**
 * A line of type whose words arrive one at a time.
 *
 * The run travels as ONE mass — the per-word treatment is opacity and nothing
 * else. Per-word X travel puts words on a shared line box sliding through each
 * other, which at any real font size is words visibly overlapping.
 */
export const Words: React.FC<WordsProps> = ({
  text,
  from,
  until,
  step = 1.7,
  dist = 30,
  style,
  accent,
}) => {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  const enter = runIn(frame, from, { dist });
  const exit = until != null ? runOut(frame, until) : null;
  const x = enter.x + (exit?.x ?? 0);
  const b = enter.blur + (exit?.blur ?? 0);

  return (
    <div
      style={{
        transform: x === 0 ? undefined : `translateX(${x.toFixed(2)}px)`,
        filter: b > 0.05 ? `blur(${b.toFixed(2)}px)` : undefined,
        opacity: exit?.opacity ?? 1,
        willChange: "transform, filter, opacity",
        ...style,
      }}
    >
      {words.map((w, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            marginRight: "0.28em",
            opacity: wordIn(frame, from, i, step),
            color: accent?.at.includes(i) ? accent.color : undefined,
          }}
        >
          {w}
        </span>
      ))}
    </div>
  );
};

/**
 * A hairline that draws itself from the left.
 *
 * Used wherever the film needs a rule that is NOT one of the field's own — a
 * card edge, a sidebar divider. It draws rather than fades so it belongs to the
 * same family as the ribbons, which also arrive by being drawn.
 */
export const DrawRule: React.FC<{
  from: number;
  width: number;
  color: string;
  height?: number;
  dur?: number;
  style?: React.CSSProperties;
}> = ({ from, width, color, height = 1, dur = 18, style }) => {
  const frame = useCurrentFrame();
  const p = winE(frame, from, from + dur, 3);
  return (
    <div
      style={{
        width: width * p,
        height,
        backgroundColor: color,
        ...style,
      }}
    />
  );
};
