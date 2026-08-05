import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  interpolateColors,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { ShaderMeshGradient } from "@/components/remocn/shader-mesh-gradient";
import { SoftBlurIn } from "@/components/remocn/soft-blur-in";

// RC-02 — Stripe Gradient (REM-45). "Recreations", episode 2.
// The fintech-landing mesh gradient, style-of: a slow pastel-to-electric
// field behind one confident headline. The copy is the self-aware joke;
// the reveal is deliberately anticlimactic — the bare lockup on the same
// still-drifting field.
//
// The loop is literally seamless: the shader clock runs one full cosine
// cycle (0 → peak → 0 across the video), so at the wrap both the field's
// position AND velocity are continuous — the drift slows, turns, and
// arrives home exactly at frame 0. Nothing resets.
//
// f0–60 field + small top label · f60 headline resolves · f135 hue drifts
// ~40° + subline · f210–270 white wash + text recedes · f270–330 lockup.
export const RC02_STRIPE_GRADIENT_DURATION = 330;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400"],
});

const DUR = RC02_STRIPE_GRADIENT_DURATION;
// Peak shader time (ms) of the cosine cycle — max drift velocity lands at
// an equivalent speed of ~0.74, squarely in "nothing moves fast enough to
// notice frame to frame".
const PEAK_MS = 2600;

// Style-of palette: indigo → violet → cyan → warm coral…
const PALETTE = ["#635bff", "#a78bfa", "#38d9f5", "#ff8f70"];
// …and the same stops hue-rotated ~40° for the beat-3 drift.
const PALETTE_SHIFTED = ["#a855f7", "#e879f9", "#4f7df0", "#ffd166"];

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// The field. Shader time t(f) = PEAK·(1−cos(2π·f/DUR))/2 via the speed
// prop (the component maps time as frame/fps·speed·1000). Colors ease
// toward the hue-shifted palette during beat 3.
const Field: React.FC = () => {
  const frame = useCurrentFrame();
  const tMs = (PEAK_MS * (1 - Math.cos((2 * Math.PI * frame) / DUR))) / 2;
  const speed = frame <= 0 ? 0 : (tMs * 30) / (frame * 1000);
  // Out on beat 3, home again under the lockup — the palette must return
  // to its f0 values or the color jump betrays the otherwise seamless wrap.
  const colors = PALETTE.map((c, i) =>
    interpolateColors(
      frame,
      [135, 210, 272, 326],
      [c, PALETTE_SHIFTED[i], PALETTE_SHIFTED[i], c],
    ),
  );
  return (
    <ShaderMeshGradient
      speed={speed}
      colors={colors}
      distortion={0.8}
      swirl={0.2}
    />
  );
};

// The white wash of beat 4 — alpha animated inside the paint, never a CSS
// opacity on a full-frame layer above the shader (the ANGLE composite trap).
const Wash: React.FC = () => {
  const frame = useCurrentFrame();
  const a = interpolate(frame, [208, 262, 292], [0, 0.82, 0], {
    ...clampOpts,
    easing: Easing.inOut(Easing.quad),
  });
  if (a <= 0) return null;
  return (
    <AbsoluteFill style={{ background: `rgba(255, 255, 255, ${a})` }} />
  );
};

// The scale-down-fade exit curve, shared by the whole text group.
// `start` is in the caller's own (Sequence-local) clock.
const exitStyle = (
  frame: number,
  start: number,
): React.CSSProperties | null => {
  if (frame < start) return null;
  const p = interpolate(frame, [start, start + 18], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.64, 0, 0.78, 0),
  });
  return {
    opacity: 1 - p,
    transform: `translateY(${p * -10}px) scale(${1 - p * 0.05})`,
  };
};

const TopLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [6, 18], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.quad),
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 170,
        textAlign: "center",
        fontSize: 34,
        fontWeight: 400,
        letterSpacing: "-0.01em",
        color: "#ffffff",
        fontFamily: `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`,
        filter: "drop-shadow(0 1px 10px rgba(30, 20, 80, 0.45))",
        opacity: enter,
        ...exitStyle(frame, 210),
      }}
    >
      The most copied gradient on the internet
    </div>
  );
};

// Headline + subline share one bounded group so they recede as one object.
const Copy: React.FC = () => {
  // Mounted in a Sequence from f60 — all thresholds here are local:
  // subline in at local 75 (abs 135), group exit at local 150 (abs 210).
  const frame = useCurrentFrame();
  const sub = interpolate(frame, [75, 87], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.2, 0.8, 0.2, 1),
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: 0,
        height: "88%",
        filter: "drop-shadow(0 2px 18px rgba(30, 20, 80, 0.4))",
        ...exitStyle(frame, 150),
      }}
    >
      <SoftBlurIn
        text="Payments, but pretty"
        blur={12}
        fontSize={88}
        color="#ffffff"
        fontWeight={600}
        speed={1.2}
      />
      {/* the short-slide-down gesture, hand-rolled: single caption line,
          small travel — the component itself cascades word-per-row */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "50%",
          marginTop: 74,
          textAlign: "center",
          fontSize: 40,
          fontWeight: 400,
          color: "rgba(255, 255, 255, 0.88)",
          fontFamily: `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`,
          opacity: sub,
          transform: `translateY(${(1 - sub) * -40}px)`,
        }}
      >
        Every SaaS site since 2019
      </div>
    </div>
  );
};

// The reveal — the bare lockup (series rule) in dark navy so it reads on
// the pastel field, entering on the fade-through curve as the wash recedes.
const Lockup: React.FC = () => {
  // Mounted in a Sequence from f270 — enter starts at local 8 (abs 278).
  const frame = useCurrentFrame();
  const local = frame - 8;
  const enterEasing = Easing.bezier(0.2, 0, 0, 1);
  const opacity = interpolate(local, [0, 13], [0, 1], {
    ...clampOpts,
    easing: enterEasing,
  });
  const y = interpolate(local, [0, 13], [6, 0], {
    ...clampOpts,
    easing: enterEasing,
  });
  const scale = interpolate(local, [0, 13], [0.99, 1], {
    ...clampOpts,
    easing: enterEasing,
  });
  const blur = interpolate(local, [0, 13], [2, 0], {
    ...clampOpts,
    easing: enterEasing,
  });
  const settled = local >= 13;
  const markSize = 96;
  const INK = "#0f172a";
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
        filter: "drop-shadow(0 2px 20px rgba(255, 255, 255, 0.35))",
        ...(settled
          ? null
          : {
              opacity,
              transform: `translateY(${y}px) scale(${scale})`,
            }),
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          ...(settled ? null : { filter: `blur(${blur}px)` }),
        }}
      >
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
            fontFamily: `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`,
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
  );
};

export const Rc02StripeGradientDemo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#635bff" }}>
    <Field />
    <TopLabel />
    <Sequence from={60}>
      <Copy />
    </Sequence>
    <Wash />
    <Sequence from={270}>
      <Lockup />
    </Sequence>
  </AbsoluteFill>
);
