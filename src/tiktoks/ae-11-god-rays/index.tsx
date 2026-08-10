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
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { ShaderGodRays } from "@/components/remocn/shader-god-rays";
import { FocusBlurResolve } from "@/components/remocn/focus-blur-resolve";
import { GlassCodeBlock } from "@/components/remocn/glass-code-block";
import { Typewriter } from "@/components/remocn/typewriter";
import { SoftBlurIn } from "@/components/remocn/soft-blur-in";

// AE-11 — God Rays (REM-73). "This is not After Effects", episode 11.
//
// The most restrained film in the series: one light source, one static title,
// one slow drift. The rays stream from the upper right for the whole video;
// the only camera move is the source drifting left across the sweep beat and
// easing home again behind the glass, so the loop's white flash lands on the
// same ray angle it left.
//
// The loop is the brief's own mechanism: the shader clock is NOT periodic, so
// instead of chasing phase the blowout peaks at near-white for the last 3
// frames and the first ~10 frames recover out of the same white — the cut
// hides inside the blown peak. The wash is an rgba background on a
// full-opacity div (the RC-02 rule): a full-frame wrapper with CSS opacity<1
// over a WebGL canvas silently drops the shader under ANGLE.
//
// The claim is "6 lines", so the code block is six numbered lines with one
// prop — real and runnable, since ShaderGodRays already fills its parent
// (no AbsoluteFill import needed). density 0.22 in the snippet is the value
// this very film renders with — the brief's 0.8 walls the frame with stripes.
export const AE11_GOD_RAYS_DURATION = 240;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "700"],
});

const SANS_STACK = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;

const BACK = "#05060a";
const WHITE = "#f6f4ee";
const DIM = "rgba(246, 244, 238, 0.62)";
const SILHOUETTE = "#07080d";
// Warm, filmic light — not the component's violet default.
const RAY_COLORS = ["#f5e9d0", "#ffffff", "#d8c9a3"];
const BLOOM_COLOR = "#8a7a55";
const WASH = "255, 250, 240";

const TITLE_AT = 45;
const SWEEP_AT = 90;
const CUT_AT = 135;
const INSTALL_AT = 195;
const BLOWOUT_AT = 225;
const DUR = AE11_GOD_RAYS_DURATION;

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const EASE_INOUT = Easing.inOut(Easing.sin);

// Six lines, one prop. ShaderGodRays is absolutely positioned inset 0, so it
// genuinely needs no AbsoluteFill around it. No blank lines: glass-code-block
// renders a blank as an unnumbered spacer, which would break the line count.
const CODE = `import { ShaderGodRays } from "./shader-god-rays";
export const Scene = () => (
  <ShaderGodRays
    density={0.22}
  />
);`;

const PANEL_W = 900;
const PANEL_H = 400;
const PANEL_TOP = 1130;

const TITLE_TOP = 830;
const TITLE_H = 200;
const TITLE_SIZE = 150;

const LOCKUP_AT = 190;

const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

// The series sign-off. It takes the title's spot once the code has said its
// piece, and rides the blowout into the white — the last legible thing in the
// frame.
const OutroLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 18], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const x = interpolate(p, [0, 1], [28, 0]);
  const blur = interpolate(p, [0, 1], [10, 0]);
  const fontSize = 96;
  return (
    <div
      style={{
        position: "absolute",
        left: 190,
        right: 190,
        top: TITLE_TOP,
        height: TITLE_H,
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

export const Ae11GodRaysDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // The one camera move: the ray source drifts left across the sweep, then
  // eases home behind the glass so the loop lands on the opening angle.
  const drift = interpolate(
    frame,
    [SWEEP_AT, CUT_AT, CUT_AT + 60, BLOWOUT_AT],
    [0, 1, 1, 0],
    { ...clampOpts, easing: EASE_INOUT },
  );
  const offsetX = interpolate(drift, [0, 1], [0.62, 0.1]);

  // Rays dim while the glass holds the frame, and blow out at the end.
  const dimBehindGlass = interpolate(
    frame,
    [CUT_AT, CUT_AT + 20],
    [0.42, 0.3],
    clampOpts,
  );
  const blowout = interpolate(
    frame,
    [BLOWOUT_AT, DUR - 3],
    [0, 1],
    { ...clampOpts, easing: Easing.in(Easing.quad) },
  );
  const intensity = Math.min(1, dimBehindGlass + blowout * 0.5);
  const bloom = 0.35 + blowout * 0.65;
  const midIntensity = 0.12 + blowout * 0.88;

  // Near-white for the last 3 frames, and the first ~10 frames recover out of
  // the same white — the loop's cut lives inside the blown peak.
  const washOut = interpolate(frame, [BLOWOUT_AT, DUR - 3], [0, 1], {
    ...clampOpts,
    easing: Easing.in(Easing.quad),
  });
  const washIn = interpolate(frame, [0, 12], [1, 0], {
    ...clampOpts,
    easing: Easing.out(Easing.quad),
  });
  const wash = Math.max(washOut, washIn);

  // The silhouette hands off to the resolving title.
  const silhouette = interpolate(
    frame,
    [TITLE_AT, TITLE_AT + 14],
    [1, 0],
    clampOpts,
  );

  const hookOut = interpolate(frame, [TITLE_AT, TITLE_AT + 10], [1, 0], clampOpts);

  // spring-scale-in for the glass panel, transform-first.
  const panelSpring = spring({
    fps,
    frame: frame - CUT_AT,
    config: { damping: 16, mass: 0.9, stiffness: 160 },
  });
  const panelScale = interpolate(panelSpring, [0, 1], [0.88, 1]);
  const panelFade = interpolate(frame, [CUT_AT, CUT_AT + 6], [0, 1], clampOpts);

  return (
    <AbsoluteFill
      style={
        {
          backgroundColor: BACK,
          "--font-geist-sans": SANS_FAMILY,
        } as React.CSSProperties
      }
    >
      <ShaderGodRays
        speed={0.3}
        colorBack={BACK}
        colorBloom={BLOOM_COLOR}
        colors={RAY_COLORS}
        density={0.22}
        intensity={intensity}
        bloom={bloom}
        spotty={0.4}
        midSize={0.35}
        midIntensity={midIntensity}
        offsetX={offsetX}
        offsetY={-0.75}
      />

      {/* Hook */}
      <Sequence durationInFrames={TITLE_AT + 12} layout="none">
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 60,
            top: 340,
            height: 90,
            opacity: hookOut,
          }}
        >
          <SoftBlurIn
            text="cinematic lighting, 6 lines"
            fontSize={52}
            fontWeight={500}
            color={DIM}
          />
        </div>
      </Sequence>

      {/* The title, in silhouette against the light from frame one… */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: TITLE_TOP,
          height: TITLE_H,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: silhouette,
        }}
      >
        <span
          style={{
            fontFamily: SANS_STACK,
            fontSize: TITLE_SIZE,
            fontWeight: 700,
            letterSpacing: "-0.03em",
            color: SILHOUETTE,
          }}
        >
          Ship it
        </span>
      </div>

      {/* …then resolving out of it. Same position, never moved — light moving
          across static type is the language here. Its built-in exit lands on
          the hard cut at f135. */}
      <Sequence
        from={TITLE_AT}
        durationInFrames={CUT_AT - TITLE_AT}
        layout="none"
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: TITLE_TOP,
            height: TITLE_H,
          }}
        >
          <FocusBlurResolve
            text="Ship it"
            fontSize={TITLE_SIZE}
            fontWeight={700}
            color={WHITE}
          />
        </div>
      </Sequence>

      {/* Hard cut: the reveal. Rays faint behind the glass. */}
      <Sequence from={CUT_AT}>
        <div
          style={{
            position: "absolute",
            left: (1080 - PANEL_W) / 2,
            top: PANEL_TOP,
            width: PANEL_W,
            height: PANEL_H,
            opacity: panelFade,
            transform: `scale(${panelScale})`,
            transformOrigin: "50% 50%",
          }}
        >
          <GlassCodeBlock
            code={CODE}
            title="scene.tsx"
            width={PANEL_W}
            height={PANEL_H}
            fontSize={26}
            glassColor="rgba(5, 6, 10, 0.5)"
            staggerFrames={6}
            aura={false}
          />
        </div>
      </Sequence>

      <Sequence from={INSTALL_AT} layout="none">
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 60,
            top: 1620,
            height: 80,
          }}
        >
          <Typewriter
            className="font-mono!"
            text="npx shadcn add @remocn/shader-god-rays"
            fontSize={38}
            fontWeight={500}
            color={DIM}
            cursorColor={DIM}
            charsPerSecond={38}
          />
        </div>
      </Sequence>

      <Sequence from={LOCKUP_AT} layout="none">
        <OutroLockup />
      </Sequence>

      {/* The blowout / recovery wash — rgba background, never CSS opacity,
          over WebGL. */}
      {wash > 0.001 ? (
        <AbsoluteFill style={{ backgroundColor: `rgba(${WASH}, ${wash})` }} />
      ) : null}
    </AbsoluteFill>
  );
};
