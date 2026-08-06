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
import { Handwrite } from "@/components/remocn/handwrite";
import { InkUnderline } from "@/components/remocn/ink-underline";
import { PaperWobble } from "@/components/remocn/paper-wobble";
import { pageTurn } from "@/components/remocn/page-turn";
import { GlassCodeBlock } from "@/components/remocn/glass-code-block";
import { Typewriter } from "@/components/remocn/typewriter";

// AE-05 — Handwrite (REM-50). "This is not After Effects", episode 5.
// The paper world: a hand is already mid-stroke on frame one, writing
// "Remotion" on a breathing sheet (the stop-motion kit's quantized clock).
// An ink underline sweeps under the finished word, the claim arrives
// quietly, hard cut to the glass reveal with the REAL Handwrite API, the
// install line types — and a page turn flips the code away onto a fresh
// sheet where the lockup sits in ink. The film's first half IS the paper
// tier; the smooth world only starts after the hard cut.
//
// f0–135 paper (write ~f0–72, underline f76, claim f105) · f135 hard cut,
// reveal · f195 install · f225–255 page-turn · lockup holds to the wrap.
export const AE05_HANDWRITE_DURATION = 270;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400"],
});

const PAPER = "#f3ecdd";
const INK = "#26242c";
const SANS = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;

const INSTALL_CMD = "npx shadcn add @remocn/handwrite";

// The real API — the brief's snippet invented strokeWidth; what ships is
// fontSize/perStep on the quantized clock.
const CODE = `export const Scene = () => (
  <AbsoluteFill>
    <Handwrite
      text="Remotion"
      fontSize={150}
      perStep={0.35}
    />
  </AbsoluteFill>
);`;

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// The claim, hand-rolled with the staggered-fade-up curve: the registry
// component pins a white stage background (same trap as matrix-decode)
// and would drop a white slab onto the paper.
const CLAIM_WORDS = "I didn't draw this. React did".split(" ");
const ClaimLine: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: "50.5%",
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 400,
        fontSize: 46,
        color: "rgba(38, 36, 44, 0.78)",
      }}
    >
      {CLAIM_WORDS.map((word, i) => {
        const p = interpolate(frame, [i * 3, i * 3 + 14], [0, 1], {
          ...clampOpts,
          easing: Easing.bezier(0.2, 0.8, 0.2, 1),
        });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              marginRight: "0.28em",
              opacity: p,
              transform: `translateY(${(1 - p) * 14}px)`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

// The sheet: paper + content breathe together inside PaperWobble. The
// paper layer overhangs the frame so the sub-1° wobble never exposes the
// stage under the sheet's corners.
const PaperScene: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    {/* PaperWobble's wrapper is an unsized inline-block — without an
        explicit absolute inset it collapses to zero height and every
        percentage box inside lands at the top of the frame. */}
    <PaperWobble style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: -60, background: PAPER }}>
        {/* faint warm vignette so the sheet reads as lit paper, not flat fill */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(120% 90% at 50% 38%, rgba(255,255,255,0.5) 0%, rgba(160,130,80,0.12) 100%)",
          }}
        />
        <div style={{ position: "absolute", inset: 60 }}>
          {/* mid-stroke on frame one: the clock starts 12 frames early, so
              the quantized reveal already has the first letter down at f0 */}
          <Sequence from={-12}>
            <div
              style={{
                position: "absolute",
                left: 40,
                right: 40,
                top: 0,
                height: "84%",
              }}
            >
              <Handwrite
                text="Remotion"
                fontSize={150}
                color={INK}
                perStep={0.35}
              />
            </div>
          </Sequence>
          <Sequence from={76}>
            <div
              style={{
                position: "absolute",
                left: (1080 - 640) / 2,
                top: 892,
                width: 640,
                height: 40,
              }}
            >
              <InkUnderline
                width={640}
                thickness={11}
                color={INK}
                durationSteps={5}
              />
            </div>
          </Sequence>
          <Sequence from={105}>
            <ClaimLine />
          </Sequence>
        </div>
      </div>
    </PaperWobble>
  </AbsoluteFill>
);

// The smooth world begins here — the unglamorous reveal.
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
        height={640}
        fontSize={38}
        aura={false}
        glassColor="rgba(10, 10, 12, 0.72)"
      />
    </AbsoluteFill>
  );
};

const RevealScene: React.FC = () => (
  <AbsoluteFill style={{ background: "#101014" }}>
    <Sequence from={2}>
      <GlassPanel />
    </Sequence>
    <Sequence from={55}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1310,
          height: 140,
        }}
      >
        <Typewriter
          text={INSTALL_CMD}
          charsPerSecond={34}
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

// The page turns onto a fresh sheet — and the sheet is signed: the lockup
// in ink, held to the wrap, where it swaps into the mid-stroke word.
const PaperOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - 22;
  const enterEasing = Easing.bezier(0.2, 0, 0, 1);
  const opacity = interpolate(local, [0, 13], [0, 1], {
    ...clampOpts,
    easing: enterEasing,
  });
  const y = interpolate(local, [0, 13], [6, 0], {
    ...clampOpts,
    easing: enterEasing,
  });
  const settled = local >= 13;
  const markSize = 100;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(120% 90% at 50% 38%, rgba(255,255,255,0.5) 0%, rgba(160,130,80,0.12) 100%)",
        }}
      />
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
          ...(settled
            ? null
            : { opacity, transform: `translateY(${y}px)` }),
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
                fill={INK}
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
              color: INK,
            }}
          >
            emocn
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Ae05HandwriteDemo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: PAPER }}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={135}>
        <PaperScene />
      </TransitionSeries.Sequence>
      {/* hard cut — the film's single punch */}
      <TransitionSeries.Sequence durationInFrames={120}>
        <RevealScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={pageTurn()}
        timing={linearTiming({ durationInFrames: 30 })}
      />
      <TransitionSeries.Sequence durationInFrames={45}>
        <PaperOutro />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
