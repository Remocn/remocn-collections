import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { ShaderCaustics } from "@/components/remocn/shader-caustics";
import { GlassCodeBlock } from "@/components/remocn/glass-code-block";
import { RollingNumber } from "@/components/remocn/rolling-number";
import { SoftBlurIn } from "@/components/remocn/soft-blur-in";

// ENG-06 — 8 lines of code. Believe it? (REM-72). "Engagement bait", episode 6.
//
// The whole video is one shader. shader-caustics runs full-bleed for all 360
// frames and everything else — the claim, the proof panel, the count, the
// lockup — happens on top of it, so the code and its output share the frame.
//
// Two deviations from the brief, both structural:
//
// 1. The loop is a cosine clock, not a tuned speed. The caustics' iterative
//    warp mixes four incommensurate time frequencies, so no linear speed makes
//    360 frames "a whole number of cycles" — the field simply is not periodic.
//    Instead the shader time runs t(f) = A·(1 − cos(2πf/360))/2 (the RC-02
//    trick): it leaves 0 with zero velocity, drifts out, and returns to
//    exactly 0 at f360, so frame 0 and frame 360 are the same picture and the
//    seam has no velocity kink. This needed an optional `time` prop on
//    shader-caustics (frame-derived clock unchanged when unset).
//
// 2. The panel's entry is a hand-rolled slide-up, not the push-through
//    presentation. push-through's exit wraps the outgoing scene in a
//    full-frame AbsoluteFill with animated opacity — exactly the wrapper that
//    silently drops a WebGL canvas (and everything painted before it) out of
//    the composite under headless ANGLE. The panel instead translates in from
//    below the frame with a blur tail (no opacity anywhere near full-frame),
//    and exits by the same path reversed, which also reads closer to the
//    brief's own storyboard line: "code panel slides up over the lower half".
//
// The eight lines are real, runnable code — line 5 is the whole shader, the
// other seven are imports, the component, and one prop — because half the
// comments will be people transcribing it.
export const ENG06_8_LINES_DURATION = 360;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "700"],
});

const SANS_STACK = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;

const WHITE = "#f4fbfe";
const DIM = "rgba(244, 251, 254, 0.6)";

// Underwater: near-black teal floor, ice-cyan filaments.
const FLOOR = "#04121a";
const LIGHT = "#9fe8ff";

const DUR = ENG06_8_LINES_DURATION;
// Total shader-time excursion in seconds. Mean drift ≈ A/12 s/s — slow swell.
const TIME_EXCURSION = 4;

const DOUBT_AT = 60;
const PANEL_AT = 120;
const COUNT_AT = 255;
const CLEAR_AT = 315;
const LOCKUP_AT = 332;

// Panel slide: 20 frames each way; fully offscreen below the 1920 frame.
const PANEL_IN = 20;
const PANEL_TRAVEL = 760;

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);

// The payload. Eight numbered lines, no blanks (a blank line renders as an
// unnumbered spacer in glass-code-block, which would break the count).
const CODE = `import { AbsoluteFill } from "remotion";
import { ShaderCaustics } from "./shader-caustics";
export const Underwater = () => (
  <AbsoluteFill>
    <ShaderCaustics intensity={1.15} />
  </AbsoluteFill>
);
export default Underwater;`;

const PANEL_W = 960;
const PANEL_H = 440;
const PANEL_TOP = 1230;

const Line: React.FC<{
  top: number;
  height: number;
  children: React.ReactNode;
}> = ({ top, height, children }) => (
  <div
    style={{
      position: "absolute",
      left: 60,
      right: 60,
      top,
      height,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {children}
  </div>
);

const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

const OutroLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 18], [0, 1], {
    ...clampOpts,
    easing: EASE_OUT,
  });
  const x = interpolate(p, [0, 1], [28, 0]);
  const blur = interpolate(p, [0, 1], [10, 0]);
  const fontSize = 100;
  return (
    <div
      style={{
        position: "absolute",
        left: 190,
        right: 190,
        top: 860,
        height: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: p,
        transform: `translateX(${x}px)`,
        filter: `blur(${blur}px)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-end" }}>
        <div style={{ marginBottom: Math.round(fontSize * 0.115) }}>
          <svg
            viewBox={R_VIEWBOX}
            width={fontSize * R_RATIO}
            height={fontSize}
            style={{ display: "block" }}
          >
            <path d={R_PATH} fill={WHITE} />
          </svg>
        </div>
        <span
          style={{
            lineHeight: 1,
            fontFamily: SANS_STACK,
            fontWeight: 400,
            fontSize,
            letterSpacing: "-0.03em",
            color: WHITE,
          }}
        >
          emocn
        </span>
      </div>
    </div>
  );
};

export const Eng06EightLinesDemo: React.FC = () => {
  const frame = useCurrentFrame();

  // The seamless-loop clock: 0 at f0, peak excursion at f180, exactly 0 again
  // at f360, with zero velocity at both ends.
  const shaderTime =
    (TIME_EXCURSION * (1 - Math.cos((2 * Math.PI * frame) / DUR))) / 2;

  // Panel: in from below the frame, out the same way. No opacity — a fading
  // full-height wrapper over a WebGL canvas drops the shader under ANGLE.
  const slideIn = interpolate(frame, [PANEL_AT, PANEL_AT + PANEL_IN], [1, 0], {
    ...clampOpts,
    easing: EASE_OUT,
  });
  const slideOut = interpolate(frame, [CLEAR_AT, CLEAR_AT + 20], [0, 1], {
    ...clampOpts,
    easing: Easing.in(Easing.cubic),
  });
  const slide = Math.max(slideIn, slideOut);
  const panelY = slide * PANEL_TRAVEL;
  const panelBlur = slide * 10;

  // Everything above the panel steps aside before the lockup.
  const clear = interpolate(frame, [CLEAR_AT, CLEAR_AT + 12], [1, 0], clampOpts);

  return (
    <AbsoluteFill
      style={
        {
          backgroundColor: FLOOR,
          "--font-geist-sans": SANS_FAMILY,
        } as React.CSSProperties
      }
    >
      <ShaderCaustics
        colors={[FLOOR, LIGHT]}
        scale={7}
        intensity={3.2}
        time={shaderTime}
      />

      {/* The claim. Stays up while the panel proves it. */}
      <div style={{ opacity: clear }}>
        <Line top={560} height={110}>
          <SoftBlurIn
            text="This is 8 lines of code."
            fontSize={72}
            fontWeight={700}
            color={WHITE}
          />
        </Line>
      </div>

      <Sequence from={DOUBT_AT} layout="none">
        <div style={{ opacity: clear }}>
          <Line top={690} height={90}>
            <SoftBlurIn
              text="Believe it?"
              fontSize={54}
              fontWeight={500}
              color={DIM}
            />
          </Line>
        </div>
      </Sequence>

      {/* The count. rolling-number reads its duration from the Sequence and
          counts across the first 80% of it, so this window is its timing:
          0 → 8 in ~48 frames, locking well before the panel drops. */}
      <Sequence from={COUNT_AT} layout="none">
        <div style={{ opacity: clear }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 860,
              height: 240,
            }}
          >
            {/* The Sequence runs open-ended to the video's end (105 frames)
                and rolling-number counts across the first 80% of that —
                speed 2.1 compresses the roll to ~40 frames so the digit
                locks at ~f295, before the clear. */}
            <RollingNumber
              from={0}
              to={8}
              fontSize={200}
              color={WHITE}
              speed={2.1}
            />
          </div>
        </div>
      </Sequence>

      {/* The proof. Frosted glass over the live caustics — the code and its
          output share the frame, which is the point. Kept to the lower half
          so the shader never fully disappears. */}
      <Sequence from={PANEL_AT} durationInFrames={CLEAR_AT + 22 - PANEL_AT}>
        <div
          style={{
            position: "absolute",
            left: (1080 - PANEL_W) / 2,
            top: PANEL_TOP,
            width: PANEL_W,
            height: PANEL_H,
            transform: `translateY(${panelY}px)`,
            filter: panelBlur > 0.05 ? `blur(${panelBlur}px)` : undefined,
          }}
        >
          <GlassCodeBlock
            code={CODE}
            title="underwater.tsx"
            width={PANEL_W}
            height={PANEL_H}
            fontSize={26}
            glassColor="rgba(6, 16, 22, 0.42)"
            staggerFrames={12}
            aura={false}
          />
        </div>
      </Sequence>

      <Sequence from={LOCKUP_AT} layout="none">
        <OutroLockup />
      </Sequence>
    </AbsoluteFill>
  );
};
