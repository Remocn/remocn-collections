import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { ShaderMetaballs } from "@/components/remocn/shader-metaballs";
import { SoftBlurIn } from "@/components/remocn/soft-blur-in";
import { GlassCodeBlock } from "@/components/remocn/glass-code-block";
import { Typewriter } from "@/components/remocn/typewriter";
import { particleDissolve } from "@/components/remocn/particle-dissolve";

// AE-06 — Metaballs (REM-54). "This is not After Effects", episode 6.
// f0–135 full-bleed metaballs + low hook line → hard cut at peak churn →
// f135–235 black reveal (glass code block, typed install line, blobs dimmed
// behind the glass) → particle-dissolve scatters the reveal into dust and the
// field re-forms under the Remocn lockup — while the shader lands one tick
// before f0, so the merge rhythm wraps unbroken.
export const AE06_METABALLS_DURATION = 295;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400"],
});

const HOOK_TEXT = "this background is 5 lines of code";
const INSTALL_CMD = "npx shadcn add @remocn/shader-metaballs";

// Shader speed at the loop seam. The hook opens here and the loop tail
// approaches shader-time 0 at this same rate, so the wrap is velocity-
// continuous, not just position-continuous.
const SEAM_SPEED = 0.6;
const DISSOLVE_FRAMES = 30;
const TAIL_SCENE = 90;

// Two saturated colors plus background — more hues and the field reads as a
// 2013 screensaver. Count stays low for the same reason: four blobs look
// intentional, ten look like a lava lamp ad.
const BALLS = {
  colorBack: "#0a0a0f",
  colors: ["#5b3df5", "#e33ec8"],
  count: 4,
  size: 0.9,
};

const CODE = `export const Scene = () => (
  <AbsoluteFill>
    <ShaderMetaballs
      count={4}
      speed={0.5}
      colorBack="#0a0a0f"
    />
  </AbsoluteFill>
);`;

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// Hook line: soft-blur-in condenses it low on the frame, then a micro
// scale-fade clears it — the out is tiny (scale to 0.98) so nothing
// distracts from the merge. Exit styles live on the line's own bounded box,
// never on an idle full-frame wrapper above the WebGL canvas.
const HookLine: React.FC = () => {
  const frame = useCurrentFrame();
  const exiting = frame >= 52;
  const exitEasing = Easing.out(Easing.cubic);
  const opacity = interpolate(frame, [52, 66], [1, 0], {
    ...clampOpts,
    easing: exitEasing,
  });
  const scale = interpolate(frame, [52, 66], [1, 0.98], {
    ...clampOpts,
    easing: exitEasing,
  });
  return (
    <div
      style={{
        // Center of the box sits at ~72% height — low, small, almost
        // apologetic; the visual is doing the arresting.
        position: "absolute",
        left: 40,
        right: 40,
        top: "56%",
        height: "32%",
        // Legibility over the saturated blobs — a contrast drop, not a glow.
        filter: "drop-shadow(0 2px 16px rgba(0, 0, 0, 0.55))",
        ...(exiting
          ? {
              opacity,
              transform: `scale(${scale})`,
            }
          : null),
      }}
    >
      <SoftBlurIn
        text={HOOK_TEXT}
        blur={12}
        fontSize={52}
        color="#fafafa"
        fontWeight={600}
        speed={1.35}
      />
    </div>
  );
};

// f0–135: hook, merge, split. One full-bleed shader, nothing else moves.
// Speed ramps 0.6 → 0.95 so the churn peaks right before the hard cut —
// the split at the top of the ramp is the money shot.
const BallsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const speed = interpolate(
    frame,
    [0, 45, 100, 135],
    [SEAM_SPEED, SEAM_SPEED, 0.78, 0.95],
    clampOpts,
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0f" }}>
      <ShaderMetaballs speed={speed} {...BALLS} />
      <Sequence from={8} durationInFrames={64}>
        <HookLine />
      </Sequence>
    </AbsoluteFill>
  );
};

// The glass panel pops on a transform-only spring: no opacity on this
// full-frame wrapper — under headless ANGLE that would drop the WebGL
// patch behind it out of the composite. The transform is omitted once the
// spring settles so no idle layer stays promoted.
const GlassPanel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame,
    fps,
    config: { damping: 30, stiffness: 320 },
  });
  const style =
    pop < 0.999 ? { transform: `scale(${0.86 + 0.14 * pop})` } : undefined;
  return (
    <AbsoluteFill style={style}>
      <GlassCodeBlock
        code={CODE}
        title="scene.tsx"
        width={880}
        height={700}
        fontSize={40}
        aura={false}
        glassColor="rgba(10, 10, 12, 0.55)"
      />
    </AbsoluteFill>
  );
};

// f135–235: black, one empty frame, then the reveal. The blobs keep drifting
// behind the glass — dimmed via the patch wrapper's opacity, which is safe
// here because the canvas is that wrapper's CHILD (children keep painting
// under ANGLE; the trap is opacity above a shader that is a sibling below).
const RevealScene: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Sequence from={2}>
        <div
          style={{
            position: "absolute",
            left: 60,
            top: 570,
            width: 960,
            height: 780,
            borderRadius: 28,
            overflow: "hidden",
            opacity: 0.25,
          }}
        >
          <ShaderMetaballs speed={SEAM_SPEED} {...BALLS} />
        </div>
        <GlassPanel />
      </Sequence>
      <Sequence from={42}>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1330,
            height: 140,
          }}
        >
          <Typewriter
            text={INSTALL_CMD}
            charsPerSecond={44}
            cursor={false}
            fontSize={30}
            color="#d4d4d8"
            fontWeight={500}
            className="font-mono!"
          />
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};

// The remocn mark — the R letterform inlined from remocn-new-logo so the
// outro lockup needs no asset fetch. The R doubles as the wordmark's first
// letter ("R" + "emocn").
const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

// The series sign-off: every TikTok ends on this lockup. Enters on the
// x-axis (house rule: text never travels on Y) inside its own bounded box —
// opacity/blur on that box is safe above the shader for the same
// child-vs-sibling reason as the hook exit.
const OutroLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const enterEasing = Easing.bezier(0.22, 1, 0.36, 1);
  const p = interpolate(frame, [0, 18], [0, 1], {
    ...clampOpts,
    easing: enterEasing,
  });
  const x = interpolate(p, [0, 1], [28, 0]);
  const blur = interpolate(p, [0, 1], [10, 0]);
  const fontSize = 108;
  const markH = fontSize;
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: 0,
        height: "84%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: p,
        transform: `translateX(${x}px)`,
        filter: `blur(${blur}px) drop-shadow(0 2px 16px rgba(0, 0, 0, 0.55))`,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-end" }}>
        <div style={{ marginBottom: Math.round(fontSize * 0.115) }}>
          <svg
            viewBox={R_VIEWBOX}
            width={markH * R_RATIO}
            height={markH}
            style={{ display: "block" }}
          >
            <path d={R_PATH} fill="#fafafa" />
          </svg>
        </div>
        <span
          style={{
            lineHeight: 1,
            fontFamily: `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`,
            fontWeight: 400,
            fontSize,
            letterSpacing: "-0.03em",
            color: "#fafafa",
          }}
        >
          emocn
        </span>
      </div>
    </div>
  );
};

// The loop tail runs the shader backward-adjacent to zero: shader time is
// (frame − TAIL_SCENE)/fps · SEAM_SPEED, so the last rendered frame sits one
// tick before f0's time 0 and the merge rhythm wraps as one unbroken beat.
// During the dissolve the blobs re-form out of the dust mid-history
// (negative time), and the lockup rides the field from right after the
// particles settle to the wrap, where it swaps into the hook line.
const LoopTailScene: React.FC = () => {
  const frame = useCurrentFrame();
  const speed =
    frame <= 0 ? 0 : (SEAM_SPEED * (frame - TAIL_SCENE)) / frame;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0f" }}>
      <ShaderMetaballs speed={speed} {...BALLS} />
      <Sequence from={DISSOLVE_FRAMES + 6}>
        <OutroLockup />
      </Sequence>
    </AbsoluteFill>
  );
};

export const Ae06MetaballsDemo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0f" }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={135}>
          <BallsScene />
        </TransitionSeries.Sequence>
        {/* hard cut — the film's single punch */}
        <TransitionSeries.Sequence durationInFrames={100}>
          <RevealScene />
        </TransitionSeries.Sequence>
        {/* radial particle-dissolve: the reveal scatters into shimmering
            dust from the center out — reading as the blobs behind the glass
            swelling forward and swallowing the panel — and the full-bleed
            field re-forms out of the same dust. */}
        <TransitionSeries.Transition
          presentation={particleDissolve({ direction: "reveal" })}
          timing={linearTiming({ durationInFrames: DISSOLVE_FRAMES })}
        />
        <TransitionSeries.Sequence durationInFrames={TAIL_SCENE}>
          <LoopTailScene />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
