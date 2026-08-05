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
import { ShaderLiquidMetal } from "@/components/remocn/shader-liquid-metal";
import { SoftBlurIn } from "@/components/remocn/soft-blur-in";
import { GlassCodeBlock } from "@/components/remocn/glass-code-block";
import { Typewriter } from "@/components/remocn/typewriter";
import { emberBurn } from "@/components/remocn/ember-burn";

// AE-01 — Liquid Metal (REM-42). "This is not After Effects", episode 1.
// f0–150 full-bleed chrome + hook line → hard cut → f150–270 black reveal
// (glass code block, typed install line) → ember-burn chars the reveal away
// in silver, the metal arrives through the burn, the Remocn lockup condenses
// over it and holds to the end — while the shader still lands one tick
// before f0, so the chrome loop stays unbroken and the outro swaps into the
// hook line across the wrap.
export const AE01_LIQUID_METAL_DURATION = 320;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400"],
});

const HOOK_TEXT = "This is not After Effects";
const INSTALL_CMD = "npx shadcn add @remocn/shader-liquid-metal";

// Shader speed at the loop seam. The hook opens here and the loop tail
// approaches shader-time 0 at this same rate, so the wrap is velocity-
// continuous, not just position-continuous.
const SEAM_SPEED = 0.35;
// Ember-burn length (40f is the effect's natural length; under ~24 it
// degrades into noise) and the full outro scene it opens: the burn, then
// the lockup holds over the metal until the wrap.
const TAIL_FRAMES = 40;
const TAIL_SCENE = 90;

// The default scale 0.6 renders the metal as an inset card, not full-bleed
// (the shader's own fullScreenPreset uses scale 1). 1.25 additionally pushes
// the card's rainbow edge-dispersion off-canvas — at exactly 1 it sits right
// on the frame border and smears the corners.
const METAL = {
  colorBack: "#000000",
  colorTint: "#c9c9d6",
  repetition: 3,
  scale: 1.25,
} as const;

// The burn glows in the metal's own silver — no fire orange in this world;
// the reveal chars away like foil, sparks reading as metal dust.
const BURN_GLOW = "#c9c9d6";

const CODE = `export const Scene = () => (
  <AbsoluteFill>
    <ShaderLiquidMetal
      speed={0.4}
      colorBack="#000000"
      repetition={3}
    />
  </AbsoluteFill>
);`;

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// Hook line: soft-blur-in condenses the sentence out of the metal, then the
// blur-out-up exit curve clears it. Exit styles apply to the line's own
// bounded box and only while non-identity — never an idle full-frame
// opacity wrapper above the WebGL canvas.
const HookLine: React.FC = () => {
  const frame = useCurrentFrame();
  const exiting = frame >= 50;
  const exitEasing = Easing.bezier(0.64, 0, 0.78, 0);
  const opacity = interpolate(frame, [50, 64], [1, 0], {
    ...clampOpts,
    easing: exitEasing,
  });
  const y = interpolate(frame, [50, 64], [0, -14], {
    ...clampOpts,
    easing: exitEasing,
  });
  const blur = interpolate(frame, [50, 64], [0, 8], {
    ...clampOpts,
    easing: exitEasing,
  });
  return (
    <div
      style={{
        // Center of the box sits at 42% height — optically high, so the
        // densest churn stays visible under the line.
        position: "absolute",
        left: 40,
        right: 40,
        top: 0,
        height: "84%",
        // Legibility over the chrome's white ridges — a contrast drop,
        // not a decorative glow.
        filter: exiting
          ? `blur(${blur}px) drop-shadow(0 2px 16px rgba(0, 0, 0, 0.55))`
          : "drop-shadow(0 2px 16px rgba(0, 0, 0, 0.55))",
        ...(exiting
          ? {
              opacity,
              transform: `translateY(${y}px)`,
            }
          : null),
      }}
    >
      <SoftBlurIn
        text={HOOK_TEXT}
        blur={14}
        fontSize={74}
        color="#fafafa"
        fontWeight={600}
        speed={1.35}
      />
    </div>
  );
};

// f0–150: hook, breathe, peak. One full-bleed shader, nothing else moves.
// Speed ramps 0.35 → 0.5 so the churn peaks right before the hard cut.
const MetalScene: React.FC = () => {
  const frame = useCurrentFrame();
  const speed = interpolate(
    frame,
    [0, 45, 105, 150],
    [SEAM_SPEED, SEAM_SPEED, 0.42, 0.5],
    clampOpts,
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <ShaderLiquidMetal speed={speed} {...METAL} />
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

// f150–270: black, one empty frame, then the reveal. The metal keeps
// breathing behind the glass — dimmed via colorTint, not CSS opacity
// (same ANGLE compositing trap as above).
const RevealScene: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Sequence from={2}>
        {/* The patch hugs the panel with a 40px halo. CSS opacity here is
            safe: the canvas is this wrapper's CHILD (children keep painting
            under ANGLE) — the trap is opacity above a shader that is a
            sibling below. */}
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
          <ShaderLiquidMetal speed={SEAM_SPEED} {...METAL} />
        </div>
        <GlassPanel />
      </Sequence>
      <Sequence from={75}>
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
// opacity/blur on that box is the pattern the hook exit already proved safe
// above the shader.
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
// tick before f0's time 0 and the wrap plays as one unbroken fold. During
// the burn the metal shows through the charred holes mid-history (negative
// time), and the lockup rides it from right after the burn to the wrap,
// where it swaps into the hook line.
const LoopTailScene: React.FC = () => {
  const frame = useCurrentFrame();
  const speed =
    frame <= 0 ? 0 : (SEAM_SPEED * (frame - TAIL_SCENE)) / frame;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <ShaderLiquidMetal speed={speed} {...METAL} />
      <Sequence from={TAIL_FRAMES + 3}>
        <OutroLockup />
      </Sequence>
    </AbsoluteFill>
  );
};

export const Ae01LiquidMetalDemo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={150}>
          <MetalScene />
        </TransitionSeries.Sequence>
        {/* hard cut — the film's single punch */}
        <TransitionSeries.Sequence durationInFrames={120}>
          <RevealScene />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={emberBurn({ glowColor: BURN_GLOW })}
          timing={linearTiming({ durationInFrames: TAIL_FRAMES })}
        />
        <TransitionSeries.Sequence durationInFrames={TAIL_SCENE}>
          <LoopTailScene />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
