import React from "react";
import { AbsoluteFill, Easing, interpolate, random } from "remotion";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";

import { CLAMP, GREEN, TEAL, GREEN_DEEP } from "./theme";
import { DotGrid } from "./dot-matrix";
import { EXPO, FADE, EXIT } from "./motion";

/**
 * ===========================================================================
 * Boundaries
 * ===========================================================================
 *
 * These were rebuilt after the first cut. The original pair were *covers*: a
 * full-frame plate of dots (or bars) faded up over the outgoing scene, held,
 * and faded off, with the incoming scene revealed underneath it partway
 * through. That construction has one fatal property — for roughly a third of
 * its length a fully-legible headline is sitting under a fully-opaque texture.
 * The frame is never clean, the type is never readable, and the boundary reads
 * as two images fighting rather than as one becoming the other.
 *
 * Both are now WIPES. A front travels across the frame; behind it the incoming
 * scene is completely clear, ahead of it the outgoing scene is completely
 * clear, and the brand texture exists ONLY as a narrow band riding the front
 * itself. Nothing is ever double-exposed, because at any pixel exactly one
 * scene is being drawn. The texture is the edge, not a veil.
 *
 * Both scenes are masked with the same gradient geometry from opposite sides,
 * so the seam is shared rather than crossfaded.
 */

/** CSS gradient angles: 0deg points up, 90deg right. Screen y grows downward. */
const angleVector = (deg: number): [number, number] => {
  const r = (deg * Math.PI) / 180;
  return [Math.sin(r), -Math.cos(r)];
};

/**
 * Mask for the side of the front that should be showing. `behind` is the
 * incoming scene (visible where the front has already passed).
 */
const wipeMask = (
  angle: number,
  front: number,
  soft: number,
  behind: boolean,
): string => {
  const a = ((front - soft) * 100).toFixed(2);
  const b = ((front + soft) * 100).toFixed(2);
  return behind
    ? `linear-gradient(${angle}deg, #000 0%, #000 ${a}%, transparent ${b}%, transparent 100%)`
    : `linear-gradient(${angle}deg, transparent 0%, transparent ${a}%, #000 ${b}%, #000 100%)`;
};

// ---------------------------------------------------------------------------
// 1. dotWipe — Neon's lattice as the leading edge
// ---------------------------------------------------------------------------

const BAND = 0.3;

type DotWipeProps = { angle: number; pitch: number };

const DotWipe: React.FC<TransitionPresentationComponentProps<DotWipeProps>> = ({
  children,
  presentationProgress,
  presentationDirection,
  passedProps,
}) => {
  const entering = presentationDirection === "entering";
  const p = presentationProgress;
  const { angle, pitch } = passedProps;

  // The front crosses the whole frame plus a band of run-up at each end, so it
  // is already at speed when it reaches frame and still at speed when it
  // leaves. Starting and stopping on the visible area is what makes a wipe
  // look mechanical.
  const front = interpolate(p, [0, 1], [-BAND, 1 + BAND], {
    ...CLAMP,
    easing: Easing.bezier(0.5, 0, 0.32, 1),
  });

  const [dx, dy] = angleVector(angle);
  const cols = Math.ceil(1280 / pitch) + 1;
  const rows = Math.ceil(720 / pitch) + 1;
  // project a cell centre onto the sweep axis, normalised to 0..1 across frame
  const span = Math.abs(dx) * 1280 + Math.abs(dy) * 720 || 1;
  const originX = dx < 0 ? 1280 : 0;
  const originY = dy < 0 ? 720 : 0;

  const mask = wipeMask(angle, front, 0.035, entering);

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      >
        {children}
      </AbsoluteFill>

      {/* The band. Drawn once, by the entering side only — it is the topmost
          presentation, and drawing it on both would double its density. */}
      {entering && front > -BAND && front < 1 + BAND ? (
        <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
          <DotGrid
            cols={cols}
            rows={rows}
            pitch={pitch}
            k={(col, row) => {
              const n = random(`dw-k-${col}-${row}`);
              return n > 0.62 ? 7 : n > 0.34 ? 5 : n > 0.14 ? 4 : 3;
            }}
            color={(col, row) => {
              // the ramp runs along the front, not across the screen, so the
              // colour travels with the edge
              const t = (col / cols + row / rows) * 0.5;
              return t < 0.5 ? GREEN_DEEP : t < 0.8 ? GREEN : TEAL;
            }}
            scale={(col, row) => {
              const px = Math.abs(col * pitch - originX);
              const py = Math.abs(row * pitch - originY);
              const proj = (Math.abs(dx) * px + Math.abs(dy) * py) / span;
              const j = (random(`dw-j-${col}-${row}`) - 0.5) * 0.09;
              // a soft triangular band centred on the front: dots swell as it
              // arrives and collapse as it leaves, on different curves
              const d = Math.abs(proj - front + j) / BAND;
              if (d >= 1) return 0;
              const ahead = proj > front;
              return ahead
                ? Math.pow(1 - d, 0.6)
                : Math.pow(1 - d, 2.1);
            }}
            opacity={(col, row) => {
              const px = Math.abs(col * pitch - originX);
              const py = Math.abs(row * pitch - originY);
              const proj = (Math.abs(dx) * px + Math.abs(dy) * py) / span;
              const d = Math.abs(proj - front) / BAND;
              return d >= 1 ? 0 : 0.55 + 0.45 * (1 - d);
            }}
            glow={9}
          />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export const dotWipe = (
  opts: { angle?: number; pitch?: number } = {},
): TransitionPresentation<DotWipeProps> => ({
  component: DotWipe,
  props: { angle: opts.angle ?? 108, pitch: opts.pitch ?? 22 },
});

// ---------------------------------------------------------------------------
// 2. auroraSweep — the hero's bars as the leading edge
// ---------------------------------------------------------------------------

const BAR_COUNT = 34;
const BAR_BAND = 0.26;

type SweepProps = { from: "left" | "right" };

/**
 * The same wipe geometry, but the edge is made of the hero's own light bars
 * igniting as the front reaches them and dying behind it. Because the front is
 * vertical the bars stay vertical, which is the only orientation the aurora
 * ever has — a diagonal bar field would not be Neon's.
 */
const AuroraSweep: React.FC<
  TransitionPresentationComponentProps<SweepProps>
> = ({ children, presentationProgress, presentationDirection, passedProps }) => {
  const entering = presentationDirection === "entering";
  const p = presentationProgress;
  const rightward = passedProps.from === "left";
  const angle = rightward ? 90 : 270;

  const front = interpolate(p, [0, 1], [-BAR_BAND, 1 + BAR_BAND], {
    ...CLAMP,
    easing: Easing.bezier(0.5, 0, 0.32, 1),
  });

  const mask = wipeMask(angle, front, 0.03, entering);

  const bars: React.ReactNode[] = [];
  if (entering) {
    for (let i = 0; i < BAR_COUNT; i++) {
      const x = (i + 0.5) / BAR_COUNT;
      // measure along the sweep direction so `from` actually reverses it
      const proj = rightward ? x : 1 - x;
      const j = random(`as-${i}`);
      const d = Math.abs(proj - front + (j - 0.5) * 0.05) / BAR_BAND;
      if (d >= 1) continue;

      // ignite fast, die slow — the trailing side of the band is the one that
      // carries the glow, which is what makes the edge feel like it is moving
      const ahead = proj > front;
      const lit = ahead ? Math.pow(1 - d, 0.5) : Math.pow(1 - d, 1.6);
      const h = 0.22 + lit * (0.5 + j * 0.6);
      const t = i / (BAR_COUNT - 1);
      const color = t < 0.55 ? GREEN : TEAL;

      bars.push(
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${x * 100}%`,
            width: Math.max(2, 2 + j * 5),
            top: `${(0.5 - h / 2) * 100}%`,
            height: `${h * 100}%`,
            marginLeft: -3,
            background: `linear-gradient(to top, ${color}00 0%, ${color} 30%, rgba(233,255,246,${0.4 + j * 0.5}) 100%)`,
            opacity: lit * (0.5 + j * 0.5),
            filter: `blur(${1 + (1 - lit) * 5}px)`,
          }}
        />,
      );
    }
  }

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      >
        {children}
      </AbsoluteFill>

      {entering ? (
        <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
          {bars}
          {/* the bloom that travels with the front */}
          <AbsoluteFill
            style={{
              background: `radial-gradient(28% 90% at ${(rightward ? front : 1 - front) * 100}% 50%, ${GREEN}33 0%, transparent 70%)`,
              mixBlendMode: "screen",
              opacity: interpolate(p, [0, 0.12, 0.88, 1], [0, 1, 1, 0], CLAMP),
            }}
          />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export const auroraSweep = (
  opts: { from?: "left" | "right" } = {},
): TransitionPresentation<SweepProps> => ({
  component: AuroraSweep,
  props: { from: opts.from ?? "left" },
});

// ---------------------------------------------------------------------------
// 3. lift — the quiet one
// ---------------------------------------------------------------------------

/**
 * Not every cut should announce itself. This is the connective tissue between
 * beats of one thought: the outgoing scene lifts and softens, the incoming one
 * settles down into place on a longer curve. Opacity and transform run
 * different lengths, and the exit is steeper than the entrance.
 */
const Lift: React.FC<TransitionPresentationComponentProps<{ px: number }>> = ({
  children,
  presentationProgress,
  presentationDirection,
  passedProps,
}) => {
  const entering = presentationDirection === "entering";
  const p = presentationProgress;
  const { px } = passedProps;

  const style: React.CSSProperties = entering
    ? {
        opacity: interpolate(p, [0.34, 0.66], [0, 1], { ...CLAMP, easing: FADE }),
        transform: `translateY(${interpolate(p, [0.28, 1], [px, 0], {
          ...CLAMP,
          easing: EXPO,
        })}px)`,
      }
    : {
        opacity: interpolate(p, [0, 0.3], [1, 0], { ...CLAMP, easing: EXIT }),
        transform: `translateY(${interpolate(p, [0, 0.5], [0, -px * 0.42], {
          ...CLAMP,
          easing: EXIT,
        })}px)`,
        filter: `blur(${interpolate(p, [0, 0.36], [0, 7], CLAMP)}px)`,
      };

  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

export const lift = (
  opts: { px?: number } = {},
): TransitionPresentation<{ px: number }> => ({
  component: Lift,
  props: { px: opts.px ?? 46 },
});
