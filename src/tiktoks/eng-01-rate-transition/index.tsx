import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { ShaderLiquidMetal } from "@/components/remocn/shader-liquid-metal";
import { rippleZoom } from "@/components/remocn/ripple-zoom";
import { SoftBlurIn } from "@/components/remocn/soft-blur-in";
import { MicroScaleFade } from "@/components/remocn/micro-scale-fade";

// ENG-01 — Rate this transition 1–10 (REM-52). "Engagement bait", ep. 1.
// One transition, three times, nothing else on screen. A question, then
// ripple-zoom fires between three liquid-metal worlds — amber, deep blue,
// near-white chrome — with identical timing on every hit so the viewer
// can study it. The third ripple lands back on the amber world with its
// shader time arriving at zero on the wrap (the AE-01 seam), so the
// restart reads as a fourth ripple.
//
// f0–60 prompt on breathing amber · hits at f60/f120/f180 (26f each) ·
// "again" after hit 2 · "1–10?" bottom third + lockup to the wrap.
export const ENG01_RATE_TRANSITION_DURATION = 240;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400"],
});

const SANS = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;
const SEAM_SPEED = 0.3;
const RIPPLE_T = 26;
const A2_LEN = 60;

// Three visibly different materials, same family (the AE-01 metal
// recipe: scale 1.25 keeps the card's edge dispersion off-canvas).
const METAL_BASE = { repetition: 3, scale: 1.25 } as const;
const AMBER = { colorBack: "#0a0500", colorTint: "#ffcf80" };
const BLUE = { colorBack: "#000208", colorTint: "#7ea8ff" };
const CHROME = { colorBack: "#000000", colorTint: "#e8e8f0" };

// The same silver ripple on every hit — do not vary strength between
// hits; the study-ability is the point.
const ripple = () =>
  rippleZoom({
    colors: ["#c9c9d6", "#8f8f9a", "#ffffff"],
    colorBack: "#000000",
  });
const rippleTiming = () => linearTiming({ durationInFrames: RIPPLE_T });

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const MetalScene: React.FC<{
  tint: { colorBack: string; colorTint: string };
}> = ({ tint }) => (
  <AbsoluteFill style={{ background: tint.colorBack }}>
    <ShaderLiquidMetal speed={SEAM_SPEED} {...METAL_BASE} {...tint} />
  </AbsoluteFill>
);

// The closing amber runs backward-adjacent to zero so the wrap lands on
// the exact f0 shader state at the exact f0 speed.
const AmberSeamScene: React.FC = () => {
  const frame = useCurrentFrame();
  const speed =
    frame <= 0 ? 0 : (SEAM_SPEED * (frame - A2_LEN)) / frame;
  return (
    <AbsoluteFill style={{ background: AMBER.colorBack }}>
      <ShaderLiquidMetal speed={speed} {...METAL_BASE} {...AMBER} />
    </AbsoluteFill>
  );
};

// The opening question: slow, no bounce, gone before the first hit.
const Prompt: React.FC = () => {
  const frame = useCurrentFrame();
  const exitEasing = Easing.bezier(0.64, 0, 0.78, 0);
  const exiting = frame >= 48;
  const opacity = interpolate(frame, [48, 58], [1, 0], {
    ...clampOpts,
    easing: exitEasing,
  });
  const blur = interpolate(frame, [48, 58], [0, 8], {
    ...clampOpts,
    easing: exitEasing,
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: 0,
        height: "84%",
        filter: exiting
          ? `blur(${blur}px) drop-shadow(0 2px 16px rgba(0, 0, 0, 0.55))`
          : "drop-shadow(0 2px 16px rgba(0, 0, 0, 0.55))",
        ...(exiting ? { opacity } : null),
      }}
    >
      <SoftBlurIn
        text="Rate this transition 1–10"
        blur={12}
        fontSize={68}
        color="#fafafa"
        fontWeight={600}
        speed={0.9}
      />
    </div>
  );
};

// Small bottom-third labels that never steal the ripple.
const BottomLabel: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      left: 60,
      right: 60,
      top: "63%",
      height: 200,
      filter: "drop-shadow(0 2px 12px rgba(0, 0, 0, 0.6))",
    }}
  >
    <MicroScaleFade
      text={text}
      fontSize={44}
      color="rgba(250, 250, 250, 0.92)"
      fontWeight={500}
    />
  </div>
);

// The series sign-off, centered over the returning amber.
const Lockup: React.FC = () => {
  const frame = useCurrentFrame();
  const enterEasing = Easing.bezier(0.2, 0, 0, 1);
  const opacity = interpolate(frame, [0, 13], [0, 1], {
    ...clampOpts,
    easing: enterEasing,
  });
  const y = interpolate(frame, [0, 13], [6, 0], {
    ...clampOpts,
    easing: enterEasing,
  });
  const settled = frame >= 13;
  const markSize = 96;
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
        filter: "drop-shadow(0 2px 16px rgba(0, 0, 0, 0.6))",
        ...(settled ? null : { opacity, transform: `translateY(${y}px)` }),
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-end" }}>
        <div style={{ marginBottom: Math.round(markSize * 0.115) }}>
          <svg
            viewBox="0 0 131.75 144.15"
            width={markSize * (131.75 / 144.15)}
            height={markSize}
            style={{ display: "block" }}
          >
            <path
              d="M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z"
              fill="#fafafa"
            />
          </svg>
        </div>
        <span
          style={{
            lineHeight: 1,
            fontFamily: SANS,
            fontWeight: 400,
            fontSize: markSize,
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

export const Eng01RateTransitionDemo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={86}>
        <MetalScene tint={AMBER} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={ripple()}
        timing={rippleTiming()}
      />
      <TransitionSeries.Sequence durationInFrames={86}>
        <MetalScene tint={BLUE} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={ripple()}
        timing={rippleTiming()}
      />
      <TransitionSeries.Sequence durationInFrames={86}>
        <MetalScene tint={CHROME} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={ripple()}
        timing={rippleTiming()}
      />
      <TransitionSeries.Sequence durationInFrames={A2_LEN}>
        <AmberSeamScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>

    <Prompt />
    <Sequence from={126} durationInFrames={46}>
      <BottomLabel text="again" />
    </Sequence>
    <Sequence from={210}>
      <BottomLabel text="1–10?" />
    </Sequence>
    <Sequence from={214}>
      <Lockup />
    </Sequence>
  </AbsoluteFill>
);
