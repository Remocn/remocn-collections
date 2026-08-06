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
import { smokeDissolve } from "@/components/remocn/smoke-dissolve";
import { PerCharacterRise } from "@/components/remocn/per-character-rise";
import { GlassCodeBlock } from "@/components/remocn/glass-code-block";
import { Typewriter } from "@/components/remocn/typewriter";
import {
  SpringSettleEnter,
  SpringSettleItem,
} from "@/components/remocn/spring-settle";

// AE-04 — Smoke Transition (REM-47). "This is not After Effects", ep. 4.
// A static-looking indigo hero sits for a full second — then smoke rolls
// in and eats it, clearing onto a completely different warm-orange scene.
// Hard cut to the glass reveal: the whole thing is one `presentation`
// prop. The install line types, smoke eats the code panel too, and it
// clears onto the lockup on the SAME indigo the film opened on — so the
// wrap only swaps content on a constant ground.
//
// f0–45 hero A · f45–75 smoke → hero B · f120 hard cut, reveal ·
// f190 install types · f225–255 smoke over the panel · f255+ lockup.
export const AE04_SMOKE_TRANSITION_DURATION = 285;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400"],
});

const INDIGO = "#1e1b4b";
const ORANGE = "#9a3412";
const SMOKE = ["#cdc6e0", "#8f88ae"];

const INSTALL_CMD = "npx shadcn add @remocn/smoke-dissolve";

const CODE = `<TransitionSeries>
  <TransitionSeries.Sequence durationInFrames={45}>
    <HeroA />
  </TransitionSeries.Sequence>
  <TransitionSeries.Transition
    presentation={smokeDissolve()}
    timing={linearTiming({durationInFrames: 30})}
  />
  <TransitionSeries.Sequence durationInFrames={45}>
    <HeroB />
  </TransitionSeries.Sequence>
</TransitionSeries>`;

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// Scene A — deep indigo product hero. The headline rises in per character,
// then NOTHING moves (the smoke needs something inert to destroy). The
// hook caption sits bottom-third.
const HeroA: React.FC = () => {
  const frame = useCurrentFrame();
  const caption = interpolate(frame, [26, 38], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.quad),
  });
  return (
    <AbsoluteFill style={{ background: INDIGO }}>
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          top: 0,
          height: "78%",
        }}
      >
        <PerCharacterRise
          text="Ship it in React"
          fontSize={104}
          color="#eef2ff"
          fontWeight={600}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: "63%",
          textAlign: "center",
          fontSize: 38,
          fontWeight: 400,
          color: "rgba(238, 242, 255, 0.82)",
          fontFamily: `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`,
          opacity: caption,
        }}
      >
        one prop. that's the whole transition
      </div>
    </AbsoluteFill>
  );
};

// Scene B — a completely different world: warm orange, serif type. Alive
// on arrival (per-character-rise), then still.
const HeroB: React.FC = () => (
  <AbsoluteFill style={{ background: ORANGE }}>
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: 0,
        height: "84%",
      }}
    >
      {/* PerCharacterRise pins its sans stack inline — the different
          voice comes from weight + the warm world instead. */}
      <PerCharacterRise
        text="a totally different scene"
        fontSize={84}
        color="#fff7ed"
        fontWeight={700}
      />
    </div>
  </AbsoluteFill>
);

// Scene C — the unglamorous reveal: the TransitionSeries IS the film.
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
        width={960}
        height={760}
        fontSize={30}
        aura={false}
        glassColor="rgba(10, 10, 12, 0.72)"
      />
    </AbsoluteFill>
  );
};

const RevealScene: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence from={2}>
      <GlassPanel />
    </Sequence>
    <Sequence from={70}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1400,
          height: 140,
        }}
      >
        <Typewriter
          text={INSTALL_CMD}
          charsPerSecond={33}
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

// Scene D — the smoke clears onto the lockup, on the same indigo the film
// opened on: across the wrap only the content changes, the ground holds.
const LockupScene: React.FC = () => {
  const frame = useCurrentFrame();
  const markSize = 108;
  return (
    <AbsoluteFill style={{ background: INDIGO }}>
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
        }}
      >
        <SpringSettleEnter local={frame - 33}>
          <SpringSettleItem index={0}>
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
                    fill="#eef2ff"
                  />
                </svg>
              </div>
              <span
                style={{
                  lineHeight: 1,
                  fontFamily: `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`,
                  fontWeight: 400,
                  fontSize: markSize,
                  letterSpacing: "-0.03em",
                  color: "#eef2ff",
                }}
              >
                emocn
              </span>
            </div>
          </SpringSettleItem>
        </SpringSettleEnter>
      </div>
    </AbsoluteFill>
  );
};

export const Ae04SmokeTransitionDemo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={75}>
        <HeroA />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={smokeDissolve({ colorBack: ORANGE, colors: SMOKE })}
        timing={linearTiming({ durationInFrames: 30 })}
      />
      <TransitionSeries.Sequence durationInFrames={75}>
        <HeroB />
      </TransitionSeries.Sequence>
      {/* hard cut — the unglamorous reveal */}
      <TransitionSeries.Sequence durationInFrames={135}>
        <RevealScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={smokeDissolve({ colorBack: INDIGO, colors: SMOKE })}
        timing={linearTiming({ durationInFrames: 30 })}
      />
      <TransitionSeries.Sequence durationInFrames={60}>
        <LockupScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
