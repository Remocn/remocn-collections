import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { TrackingIn } from "@/components/remocn/tracking-in";
import { SoftBlurIn } from "@/components/remocn/soft-blur-in";

// RC-06 — Shot on iPhone (REM-59). "Recreations", episode 6.
// The phone-camera-ad end card, style-of: one thin white line at a time on an
// empty charcoal field, letters settling into their tracking rather than
// snapping, enormous negative space, and a beat of nothing between lines. The
// ground never changes for the whole 300 frames, so the wrap is a single flat
// colour meeting itself — there is no seam to hide.
export const RC06_SHOT_ON_IPHONE_DURATION = 300;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["300", "400"],
});

const SANS_STACK = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;
const MONO_STACK = "ui-monospace, 'SF Mono', Menlo, monospace";

// Charcoal, never pure black — the near-black IS the look; at #000 the frame
// reads as a missing render rather than a lit stage.
const FIELD = "#0e0e10";
const WHITE = "#f5f5f7";

const LINE_ONE = "Shot on a laptop";
const LINE_TWO = "no film crew. no budget";
const CREDIT = "by someone with no camera";

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// One exit for every line in the film, lifted from blur-out-up: 14 frames,
// its easing, small travel and a large blur. Reused rather than varied
// because the rhythm — line, hold, clear, nothing — is the whole edit.
const EXIT_FRAMES = 14;
const exitStyle = (frame: number, at: number): React.CSSProperties | undefined => {
  if (frame < at) return undefined;
  const easing = Easing.bezier(0.64, 0, 0.78, 0);
  const p = interpolate(frame, [at, at + EXIT_FRAMES], [0, 1], {
    ...clampOpts,
    easing,
  });
  return {
    opacity: 1 - p,
    transform: `translateY(${p * -18}px)`,
    filter: `blur(${p * 14}px)`,
  };
};

// The signature move. tracking-in runs WIDE to tight — that is what the name
// describes and what the component does; the letters drift together into
// their resting spacing over a spring with a long tail, so the last fifth of
// the move crawls. Thin 300 weight, because the reference is all air.
const TrackedLine: React.FC<{
  text: string;
  startTracking: number;
  fontSize: number;
  exitAt: number;
}> = ({ text, startTracking, fontSize, exitAt }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        top: 0,
        height: "84%",
        ...exitStyle(frame, exitAt),
      }}
    >
      <TrackingIn
        text={text}
        startTracking={startTracking}
        startBlur={14}
        fontSize={fontSize}
        color={WHITE}
        fontWeight={300}
      />
    </div>
  );
};

// The credit sits far below the line and never competes with it: small, dim,
// arriving after the headline has already come to rest.
const CreditLine: React.FC<{ exitAt: number }> = ({ exitAt }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        top: 1180,
        height: 160,
        ...exitStyle(frame, exitAt),
      }}
    >
      <SoftBlurIn
        text={CREDIT}
        blur={10}
        fontSize={34}
        color="rgba(245, 245, 247, 0.55)"
        fontWeight={300}
        speed={0.8}
      />
    </div>
  );
};

// The remocn mark — the R letterform inlined from remocn-new-logo so the
// outro lockup needs no asset fetch.
const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

// The sign-off arrives the same way the lines did — no scale, no slide, just
// the resolve — with the one component the whole film is made of named in
// mono beneath it.
const OutroLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 22], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const labelP = interpolate(frame, [16, 34], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const fontSize = 96;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 0,
          height: "84%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: p,
          filter: `blur(${interpolate(p, [0, 1], [12, 0])}px)`,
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
              fontWeight: 300,
              fontSize,
              letterSpacing: "-0.03em",
              color: WHITE,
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
          top: 1180,
          display: "flex",
          justifyContent: "center",
          opacity: labelP * 0.55,
        }}
      >
        <span
          style={{
            fontFamily: MONO_STACK,
            fontSize: 30,
            color: WHITE,
            letterSpacing: "0.04em",
          }}
        >
          tracking-in
        </span>
      </div>
    </AbsoluteFill>
  );
};

export const Rc06ShotOnIphoneDemo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: FIELD }}>
      {/* Beat 1–3: the line settles, the credit joins it, both clear. */}
      <Sequence durationInFrames={164} layout="none">
        <TrackedLine
          text={LINE_ONE}
          startTracking={0.5}
          fontSize={82}
          exitAt={150}
        />
      </Sequence>
      <Sequence from={78} durationInFrames={86} layout="none">
        <CreditLine exitAt={72} />
      </Sequence>
      {/* A beat of nothing. The empty frame is part of the rhythm, not a gap
          to be filled. */}
      <Sequence from={176} durationInFrames={80} layout="none">
        {/* Wider start, so the second line travels further into its rest and
            the move reads as a variation rather than a repeat. */}
        <TrackedLine
          text={LINE_TWO}
          startTracking={0.68}
          fontSize={72}
          exitAt={66}
        />
      </Sequence>
      <Sequence from={262} layout="none">
        <OutroLockup />
      </Sequence>
    </AbsoluteFill>
  );
};
