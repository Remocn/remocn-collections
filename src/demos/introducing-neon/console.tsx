import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

import {
  BREATHE_SECONDS,
  CLAMP,
  MONO,
  R_PANEL,
  R_WELL,
  STATUS_ACTIVE,
  STATUS_SCALING,
  STATUS_SLEEPING,
  TIGHT,
  UI_BORDER,
  UI_CARD,
  UI_FG,
  UI_MUTED_FG,
} from "./theme";
import { fadeIn } from "./motion";

/**
 * ===========================================================================
 * Neon's console vocabulary
 * ===========================================================================
 *
 * The cards were rectangles with a glowing round dot, which is the default
 * shape of every AI-generated dashboard and reads as exactly that. The fix was
 * not to invent decoration — it was to go and read what Neon's own product
 * components are made of. Their registry (`neonui-docs.vercel.app/r/*.json`)
 * ships StatusBadge, ComputeStatus, MetricCard, LogsViewer and BranchTree, and
 * the house rules are specific and unusual enough to be worth obeying exactly:
 *
 *   1. THE DOT IS SQUARE. `size-1.5`, no radius. A round dot is not their
 *      system; it is the generic one.
 *   2. COLOUR LIVES ONLY IN THE DOT. Their comment: "Text stays muted so a
 *      wall of badges reads calmly on the dashboard." Green text everywhere
 *      is the thing that makes a panel look synthetic.
 *   3. ALIVE STATES BREATHE, THEY DO NOT BLINK. `neon-status-breathe` is
 *      2.6s ease-in-out, opacity 0.45 -> 1, with a 6px glow only at the peak.
 *      Their source says it in as many words: "never a blink."
 *   4. SEGMENTS ARE FENCED. A mono readout is split by 1px x 12px hairlines
 *      (`<Fence/>`), not by bullets, pipes or gaps.
 *   5. SURFACES ARE SHARP. Panels `rounded-lg`, badges `rounded-sm`. The
 *      12-14px radius everything-is-a-pill look is not theirs.
 *   6. CHARTS ARE HATCHED. MetricCard fills its area with a gradient AND an
 *      8px vertical stripe pattern at 0.16 opacity, over an feTurbulence
 *      noise plate at 0.055. That vertical striping is what makes a Neon
 *      chart recognisable at a glance — and it rhymes with the hero's bars.
 *
 * There is also a real amber in their system (`--status-scaling: #f59e0b`),
 * which is the only non-green accent Neon allows itself. Using it once, on the
 * one card that is actually scaling, is worth more than any added ornament.
 */

export type Status = "active" | "scaling" | "sleeping";

const STATUS_COLOR: Record<Status, string> = {
  active: STATUS_ACTIVE,
  scaling: STATUS_SCALING,
  sleeping: STATUS_SLEEPING,
};

/**
 * The square status dot. `alive` states breathe on Neon's own 2.6s cadence —
 * a continuous sine between 0.45 and 1 with the glow rising only at the peak,
 * which is a slow inhale rather than the on/off tick a naive pulse produces.
 */
export const StatusDot: React.FC<{
  status?: Status;
  /** breathe; sleeping states hold steady by definition */
  alive?: boolean;
  size?: number;
}> = ({ status = "active", alive = true, size = 7 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const color = STATUS_COLOR[status];

  const phase = (frame / (BREATHE_SECONDS * fps)) * Math.PI * 2;
  // 0 at the troughs, 1 at the peak — matching the 0%/50%/100% keyframes
  const breath = alive ? (1 - Math.cos(phase)) / 2 : 1;
  const opacity = alive ? 0.45 + 0.55 * breath : 1;
  const glow = alive ? breath : 0;

  return (
    <span
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        background: color,
        opacity,
        // the glow is part of the breath, not a constant halo
        boxShadow: glow > 0.02 ? `0 0 6px 1px ${color}${Math.round(glow * 0x73).toString(16).padStart(2, "0")}` : "none",
      }}
    />
  );
};

/** the hairline that separates segments of a mono readout */
export const Fence: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <span
    style={{
      width: 1,
      height: 12,
      flexShrink: 0,
      // Neon draws this at `bg-border/60` (#262727 at 60%) for a screen read
      // from 60cm. At 720p under H.264 that is literally invisible: the
      // segments end up looking gap-separated and the device disappears. The
      // hairline is lifted to hold the same *apparent* weight on a frame.
      background: "rgba(255,255,255,0.16)",
      opacity,
    }}
  />
);

/**
 * The panel. Neon's `--card` is #131414 and its border #262727 — a step
 * darker and a step tighter than the marketing site's ramp, which is what
 * makes a surface read as product rather than as page.
 */
export const panel: React.CSSProperties = {
  background: UI_CARD,
  border: `1px solid ${UI_BORDER}`,
  borderRadius: R_PANEL,
};

/** the recessed fill for code, logs and inputs */
export const wellStyle: React.CSSProperties = {
  background: "#0e0f0f",
  border: `1px solid ${UI_BORDER}`,
  borderRadius: R_WELL,
};

/**
 * A ComputeStatus-style readout: a square dot, the state word, then fenced
 * segments of meta. This is Neon's actual header pattern, and it replaces the
 * dot-plus-title-plus-right-aligned-meta arrangement that every dashboard
 * mock has.
 */
export const StatusLine: React.FC<{
  status?: Status;
  alive?: boolean;
  /** the state word, e.g. `active` */
  state: string;
  /** fenced segments after the state */
  segments?: string[];
  local: number;
  at?: number;
}> = ({ status = "active", alive = true, state, segments = [], local, at = 2 }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 10,
      fontFamily: MONO,
      fontSize: 13,
      letterSpacing: TIGHT,
      color: UI_MUTED_FG,
      opacity: fadeIn(local, at, 8),
    }}
  >
    <StatusDot status={status} alive={alive} />
    <span style={{ color: UI_FG }}>{state}</span>
    {segments.map((seg, i) => (
      <React.Fragment key={seg}>
        <Fence opacity={fadeIn(local, at + 4 + i * 3, 8)} />
        <span style={{ opacity: fadeIn(local, at + 5 + i * 3, 8) }}>{seg}</span>
      </React.Fragment>
    ))}
  </div>
);

/**
 * MetricCard's chart language: a monotone line over a gradient area, an 8px
 * vertical stripe pattern, and a noise plate. All three together — the stripes
 * are the recognisable part, and they are the same vertical rhythm as the
 * hero's bar field, which is presumably not an accident on their side either.
 */
export const HatchedArea: React.FC<{
  width: number;
  height: number;
  /** 0..1 samples, left to right */
  values: number[];
  /** 0..1 of the series drawn */
  progress?: number;
  color?: string;
  strokeWidth?: number;
}> = ({ width, height, values, progress = 1, color = STATUS_ACTIVE, strokeWidth = 2 }) => {
  const uid = React.useId().replace(/[:]/g, "");
  const n = values.length - 1;
  const cut = Math.max(1, Math.round(progress * n));

  const pts: string[] = [];
  for (let i = 0; i <= cut; i++) {
    const x = (i / n) * width;
    const y = height - values[i] * height * 0.9;
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  const line = pts.join(" ");
  const area = `${line} L${((cut / n) * width).toFixed(1)} ${height} L0 ${height} Z`;

  return (
    <svg width={width} height={height} style={{ display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`${uid}-g`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.18} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
        <pattern
          id={`${uid}-s`}
          patternUnits="userSpaceOnUse"
          width={8}
          height={height}
        >
          <line
            x1="0.5"
            x2="0.5"
            y1="0"
            y2={height}
            stroke={color}
            strokeOpacity={0.3}
            strokeWidth={0.75}
          />
        </pattern>
        <filter id={`${uid}-n`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves={2} seed={7} />
        </filter>
      </defs>
      <rect width={width} height={height} fill="white" filter={`url(#${uid}-n)`} opacity={0.07} />
      <path d={area} fill={`url(#${uid}-g)`} />
      <path d={area} fill={`url(#${uid}-s)`} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
};

/**
 * `neon-stripe-march`: a 45° stripe band that travels 9.9px per cycle. Neon
 * uses it for work in flight — the honest alternative to a spinner, because it
 * shows direction without pretending to know a percentage.
 */
export const MarchingStripes: React.FC<{
  width: number | string;
  height?: number;
  color?: string;
  opacity?: number;
  /** 0..1 of the bar that is filled */
  fill?: number;
}> = ({ width, height = 4, color = STATUS_ACTIVE, opacity = 1, fill = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // one 9.9px cycle per 0.6s, which is their `neon-stripe-march` cadence
  const shift = ((frame / fps) / 0.6) * 9.9;
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 999,
        background: "#0e0f0f",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${Math.max(0, Math.min(1, fill)) * 100}%`,
          height: "100%",
          opacity,
          backgroundImage: `repeating-linear-gradient(115deg, ${color} 0px, ${color} 2px, transparent 2px, transparent 5px)`,
          backgroundSize: "9.9px 100%",
          backgroundPosition: `${shift.toFixed(2)}px 0`,
        }}
      />
    </div>
  );
};

/** a `rounded-sm` badge — Neon's chips are nearly square, not pills */
export const badge = (accent = false): React.CSSProperties => ({
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  padding: "4px 9px",
  borderRadius: 3,
  border: `1px solid ${accent ? `${STATUS_ACTIVE}55` : UI_BORDER}`,
  background: accent ? "transparent" : "#0e0f0f",
  fontFamily: MONO,
  fontSize: 12.5,
  letterSpacing: TIGHT,
  color: accent ? STATUS_ACTIVE : UI_MUTED_FG,
  whiteSpace: "nowrap",
});

/** a value that counts and lands, in the console's mono register */
export const counter = (local: number, at: number, frames = 22) =>
  interpolate(local, [at, at + frames], [0, 1], {
    ...CLAMP,
    easing: (t) => 1 - Math.pow(1 - t, 3),
  });
