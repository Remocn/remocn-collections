import React from "react";
import {
  AbsoluteFill,
  Easing,
  Freeze,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { SignupFlow } from "@/components/remocn/signup-flow";

// TUT-04 — Fake a live demo (REM-61). "Micro-tutorials", episode 4.
//
// The whole film is ONE take of signup-flow, which is not a UI kit but a
// pre-scripted 350-frame performance: it owns its own cursor, its own field
// states, its own submit and toast. So the edit does not invent beats — it
// reads the component's schedule and puts labels on it. Its clock is offset
// with a negative Sequence so the freeze that opens the film and the first
// frame of the walkthrough are the same instant, and the cut between them is
// invisible.
//
// signup-flow's internal beats (its own frames): card settles by 64, first
// field click 66, email 100, password 144, confirm 182, submit hover 224 →
// press 234 → loading 240, success + toast 282.
export const TUT04_FAKE_A_LIVE_DEMO_DURATION = 450;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "600"],
});

const SANS_STACK = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;

const INK = "#09090b";
const WHITE = "#fafafa";

// The film's clock against the component's: flowFrame = filmFrame + LEAD.
// The hook freezes on exactly the frame the walkthrough resumes from.
const LEAD = 15;
const HOOK = 45;
const HOOK_SF = HOOK + LEAD; // 60 — card settled, cursor still at rest
const WALK = 270;
const WHY_AT = HOOK + WALK; // 315
const CTA_AT = 390;

const HOOK_TEXT = "This is not a screen recording";
const CTA_TEXT = "Save this for your next launch";
const WHY_LINES = ["No retakes", "No lag", "No cursor jitter"];

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// signup-flow draws into a 1280-wide coordinate space with its card centred
// at (640, 338) — a 376px card, which is 29% of the width and far too small
// for a vertical frame. The stage is scaled up about its card centre so the
// card fills the phone, and the flat muted background covers the overscan.
const STAGE_W = 1280;
const STAGE_H = 676;
const STAGE_SCALE = 2.2;

const Stage: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 540,
      top: 940,
      width: STAGE_W,
      height: STAGE_H,
      transform: `translate(-50%, -50%) scale(${STAGE_SCALE})`,
      transformOrigin: "50% 50%",
    }}
  >
    <SignupFlow
      title="Create an account"
      description="Enter your information below"
      email="you@remocn.dev"
      createLabel="Create account"
      toastTitle="Account created"
      mode="light"
    />
  </div>
);

// Step labels ride a dark pill so they survive over the light UI, and they
// never arrive on the same frame as a click — the viewer is watching the
// cursor, and two events at once reads as a glitch rather than a step.
const StepLabel: React.FC<{ text: string; out: number }> = ({ text, out }) => {
  const frame = useCurrentFrame();
  const inP = interpolate(frame, [0, 12], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const outP = interpolate(frame, [out, out + 10], [1, 0], {
    ...clampOpts,
    easing: Easing.in(Easing.quad),
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 150,
        display: "flex",
        justifyContent: "center",
        opacity: inP * outP,
        transform: `translateX(${interpolate(inP, [0, 1], [18, 0])}px)`,
      }}
    >
      <span
        style={{
          padding: "22px 40px",
          borderRadius: 999,
          backgroundColor: INK,
          color: WHITE,
          fontFamily: SANS_STACK,
          fontSize: 40,
          fontWeight: 600,
          letterSpacing: "-0.02em",
        }}
      >
        {text}
      </span>
    </div>
  );
};

const HookLine: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [2, 16], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 150,
        display: "flex",
        justifyContent: "center",
        opacity: p,
        transform: `translateX(${interpolate(p, [0, 1], [20, 0])}px)`,
      }}
    >
      <span
        style={{
          padding: "24px 44px",
          borderRadius: 999,
          backgroundColor: INK,
          color: WHITE,
          fontFamily: SANS_STACK,
          fontSize: 42,
          fontWeight: 600,
          letterSpacing: "-0.02em",
        }}
      >
        {HOOK_TEXT}
      </span>
    </div>
  );
};

// The argument, over the finished screen dimmed back so the words own the
// frame without cutting away from the thing they are about.
const WhyItWins: React.FC = () => {
  const frame = useCurrentFrame();
  // Heavy enough that the words own the frame — at 0.72 the form's own
  // labels still competed with them line for line.
  const dim = interpolate(frame, [0, 14], [0, 0.86], {
    ...clampOpts,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: `rgba(9, 9, 11, ${dim})` }} />
      <div
        style={{
          position: "absolute",
          left: 110,
          right: 110,
          top: 700,
          display: "flex",
          flexDirection: "column",
          gap: 52,
        }}
      >
        {WHY_LINES.map((line, i) => {
          const p = interpolate(frame - 8 - i * 9, [0, 16], [0, 1], {
            ...clampOpts,
            easing: Easing.bezier(0.22, 1, 0.36, 1),
          });
          return (
            <span
              key={line}
              style={{
                fontFamily: SANS_STACK,
                fontSize: 76,
                fontWeight: 600,
                color: WHITE,
                letterSpacing: "-0.03em",
                opacity: p,
                transform: `translateX(${interpolate(p, [0, 1], [24, 0])}px)`,
              }}
            >
              {line}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// The remocn mark — the R letterform inlined from remocn-new-logo so the
// outro lockup needs no asset fetch.
const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

// The sign-off sits on the flow reset to the very frame the film opened on,
// so the wrap is one still image with the text swapped over it.
const OutroLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 18], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const ctaP = interpolate(frame, [14, 30], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const fontSize = 84;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 140,
          display: "flex",
          justifyContent: "center",
          opacity: p,
          transform: `translateX(${interpolate(p, [0, 1], [24, 0])}px)`,
        }}
      >
        {/* No plate behind the lockup — on the light stage the mark is ink
            itself, the way it would sit on the product. */}
        <div style={{ display: "flex", alignItems: "flex-end" }}>
          <div style={{ marginBottom: Math.round(fontSize * 0.115) }}>
            <svg
              viewBox={R_VIEWBOX}
              width={fontSize * R_RATIO}
              height={fontSize}
              style={{ display: "block" }}
            >
              <path d={R_PATH} fill={INK} />
            </svg>
          </div>
          <span
            style={{
              lineHeight: 1,
              fontFamily: SANS_STACK,
              fontWeight: 400,
              fontSize,
              letterSpacing: "-0.03em",
              color: INK,
            }}
          >
            emocn
          </span>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 150,
          display: "flex",
          justifyContent: "center",
          opacity: ctaP,
          transform: `translateX(${interpolate(ctaP, [0, 1], [18, 0])}px)`,
        }}
      >
        <span
          style={{
            padding: "20px 38px",
            borderRadius: 999,
            backgroundColor: INK,
            color: "rgba(250, 250, 250, 0.75)",
            fontFamily: SANS_STACK,
            fontSize: 34,
            fontWeight: 400,
          }}
        >
          {CTA_TEXT}
        </span>
      </div>
    </AbsoluteFill>
  );
};

export const Tut04FakeALiveDemoDemo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#f4f4f5" }}>
      {/* HOOK — the flow held on one frame. Nothing moves, which is the
          joke: a screen recording could not be this still. */}
      <Sequence durationInFrames={HOOK} layout="none">
        <Freeze frame={HOOK_SF}>
          <Stage />
        </Freeze>
        <HookLine />
      </Sequence>

      {/* WALKTHROUGH — one unbroken take, running all the way to the CTA.
          The negative inner Sequence hands signup-flow a clock already at
          HOOK_SF, so this resumes exactly where the freeze left off.

          It deliberately runs THROUGH the "why it wins" beat rather than
          freezing under it: a <Freeze> inside a Sequence that carries an
          explicit durationInFrames ignores its own frame prop (verified by
          changing the value and getting an identical render), and letting
          the take keep playing under the dim is both simpler and truer to
          the claim that this is one continuous shot. */}
      <Sequence from={HOOK} durationInFrames={CTA_AT - HOOK} layout="none">
        <Sequence from={-HOOK_SF} layout="none">
          <Stage />
        </Sequence>
        {/* Labels land clear of the clicks: the first press is at film 51,
            the submit press at 219. */}
        <Sequence from={13} durationInFrames={52} layout="none">
          <StepLabel text="1. Cursor moves" out={40} />
        </Sequence>
        <Sequence from={72} durationInFrames={78} layout="none">
          <StepLabel text="2. Fields fill" out={64} />
        </Sequence>
        <Sequence from={168} durationInFrames={95} layout="none">
          <StepLabel text="3. State resolves" out={80} />
        </Sequence>
      </Sequence>

      {/* WHY IT WINS — the same take, dimmed back so the words own the
          frame without cutting away from the thing they are about. */}
      <Sequence from={WHY_AT} durationInFrames={CTA_AT - WHY_AT} layout="none">
        <WhyItWins />
      </Sequence>

      {/* CTA — the flow back at the opening frame, so the loop is a text
          swap over one unchanged image. */}
      <Sequence from={CTA_AT} layout="none">
        <Freeze frame={HOOK_SF}>
          <Stage />
        </Freeze>
        <OutroLockup />
      </Sequence>
    </AbsoluteFill>
  );
};
