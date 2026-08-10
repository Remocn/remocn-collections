/**
 * Small pieces shared across scenes. Each one is something creem.io draws.
 */

import type { CSSProperties, ReactNode } from "react";

import { runIn, wordIn } from "../motion";
import { INK, W } from "../theme";

/**
 * A run of text that enters correctly.
 *
 * THE ONLY SAFE WAY TO ANIMATE TYPE IN: one translateX on the whole run, with
 * the stagger living purely in per-word OPACITY.
 *
 * Browsers snap glyph BASELINES to whole device pixels while keeping horizontal
 * advances sub-pixel, so the identical curve that ticks vertically is smooth
 * horizontally — text travels on X or it does not travel.
 *
 * And the stagger must not be per-word X: words share a line box, so per-word
 * travel slides them through each other ("Sell softwareglobally"). It also must
 * not put a transform on the word spans at all — a transform forces
 * `display: inline-block`, an atomic box, which breaks a two-tone inline
 * paragraph by wrapping one half onto its own line.
 */
export const Run: React.FC<{
  frame: number;
  at: number;
  text: string;
  style: CSSProperties;
  /** frames between word reveals */
  step?: number;
  dist?: number;
  /** words at these indices take the accent colour */
  accent?: { color: string; from?: number; to?: number };
}> = ({ frame, at, text, style, step = 3, dist = 34, accent }) => {
  const words = text.split(" ");
  const t = runIn(frame, at, dist);

  return (
    <div
      style={{
        ...style,
        transform: t.x > 0.02 ? `translateX(${t.x.toFixed(2)}px)` : undefined,
        willChange: t.x > 0.02 ? "transform" : undefined,
      }}
    >
      {words.map((w, i) => {
        const inAccent =
          accent && i >= (accent.from ?? 0) && i <= (accent.to ?? words.length);
        return (
          <span
            key={i}
            style={{
              opacity: wordIn(frame, at, i, step),
              color: inAccent ? accent.color : undefined,
              // A gap between animated spans has to be margin, not a space
              // character: inside `white-space: pre` a trailing space in an
              // inline box does not collapse and doubles up.
              marginRight: i < words.length - 1 ? "0.26em" : undefined,
              // `text-indent` INHERITS and an inline-block is a block
              // container, so a heading's first-line indent would re-apply in
              // front of every single word.
              textIndent: 0,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/**
 * The circled check the site puts beside every list item on its cards.
 * Drawn, not a glyph — a font's ✓ falls back silently and lands at the wrong
 * optical weight next to a 5px border.
 */
export const Check: React.FC<{ size: number; color?: string; fill?: string }> = ({
  size,
  color = INK,
  fill = "none",
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", flexShrink: 0 }}>
    <circle cx="12" cy="12" r="10" fill={fill} stroke={color} strokeWidth="2.2" />
    <path
      d="M7.5 12.4l3 3 6-6.4"
      fill="none"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** The arrow the site puts in its buttons. */
export const Arrow: React.FC<{ size: number; color?: string }> = ({
  size,
  color = INK,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", flexShrink: 0 }}>
    <path
      d="M5 12h14M12 5l7 7-7 7"
      fill="none"
      stroke={color}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * The dot lattice the site prints inside its revenue-splits panel.
 * A CSS radial-gradient, so it costs one paint instead of a thousand nodes.
 */
export const DotField: React.FC<{
  color: string;
  gap?: number;
  dot?: number;
  style?: CSSProperties;
}> = ({ color, gap = 26, dot = 2.2, style }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      backgroundImage: `radial-gradient(${color} ${dot}px, transparent ${dot}px)`,
      backgroundSize: `${gap}px ${gap}px`,
      ...style,
    }}
  />
);

/**
 * A dotted connector with a signal running along it — the site draws dotted
 * arrows between the three panels of its splits diagram, and a held diagram
 * needs something sent ALONG its geometry rather than the geometry itself moved.
 *
 * `pathLength={1}` normalises the dash maths, the gap is longer than the path so
 * exactly one bar exists (no wrap-around chase), and both ends of the run fade.
 */
export const Wire: React.FC<{
  x: number;
  y: number;
  len: number;
  /** 0 → no signal yet, 1 → signal has crossed */
  signal: number;
  color: string;
  live: number;
}> = ({ x, y, len, signal, color, live }) => {
  const SEG = 0.22;
  const off = SEG - signal * (1 + SEG);
  const edge = Math.min(signal / 0.14, (1 - signal) / 0.14, 1);

  return (
    <svg
      width={len}
      height={22}
      viewBox={`0 0 ${len} 22`}
      style={{ position: "absolute", left: x, top: y, opacity: live }}
    >
      <line
        x1="2"
        y1="11"
        x2={len - 12}
        y2="11"
        stroke={color}
        strokeWidth="3"
        strokeDasharray="5 8"
        strokeLinecap="round"
        opacity={0.55}
      />
      <path
        d={`M${len - 16} 4l7 7-7 7`}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.75}
      />
      {signal > 0.001 && signal < 0.999 ? (
        <line
          x1="2"
          y1="11"
          x2={len - 12}
          y2="11"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={`${SEG} ${1 + SEG}`}
          strokeDashoffset={off}
          opacity={Math.max(0, edge)}
        />
      ) : null}
    </svg>
  );
};

/** A centred absolutely-positioned box. Scene layout is all explicit. */
export const At: React.FC<{
  x: number;
  y: number;
  children: ReactNode;
  /** origin: "c" centres on (x,y), "tl" puts the top-left there */
  o?: "c" | "tl";
  style?: CSSProperties;
}> = ({ x, y, children, o = "c", style }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: o === "c" ? "translate(-50%, -50%)" : undefined,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Horizontally centred at a given y. */
export const Mid: React.FC<{ y: number; children: ReactNode; style?: CSSProperties }> = ({
  y,
  children,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: y,
      width: W,
      display: "flex",
      justifyContent: "center",
      ...style,
    }}
  >
    {children}
  </div>
);
