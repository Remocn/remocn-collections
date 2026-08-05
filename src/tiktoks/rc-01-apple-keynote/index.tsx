import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { Backdrop } from "@/components/remocn/backdrop";
import { SoftBlurIn } from "@/components/remocn/soft-blur-in";

// RC-01 — Apple Keynote (REM-44). "Recreations", episode 1.
// The tech-keynote title sequence, style-of: enormous white phrases on
// pure black, one at a time, always the same optical center, always the
// same beat. Each resolves from blur (soft-blur-in, tuned expensive) and
// recedes on the scale-down-fade exit curve; the reveal card fades up
// through (the fade-through enter curve) onto the Remocn lockup with the
// two component names in mono — the reverence was engineering all along.
// The card holds to the wrap (series rule: end on the lockup); f0 is pure
// black, so the loop lands one frame of black before "Thinner." returns.
//
// f0–60 "Thinner." · f60–120 "Lighter." · f120–180 "Faster."
// f180–255 "And one more thing." (two lines) · f255–360 reveal card.
export const RC01_APPLE_KEYNOTE_DURATION = 360;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400"],
});

const INK = "#ffffff";

// The scale-down-fade exit, applied to a phrase's own wrapper (the text
// components' metrics differ, so swapping components mid-life would shift
// glyphs; the curve is the grammar). Tiny delta on purpose — receding,
// not shrinking.
const EXIT_FRAMES = 11;
const exitStyle = (
  frame: number,
  durationInFrames: number,
): React.CSSProperties | null => {
  const exitStart = durationInFrames - EXIT_FRAMES;
  if (frame < exitStart) return null;
  const p = interpolate(frame, [exitStart, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.64, 0, 0.78, 0),
  });
  return {
    opacity: 1 - p,
    transform: `translateY(${p * -8}px) scale(${1 - p * 0.04})`,
  };
};

// One keynote phrase: resolves from heavy blur dead center (~18f — the
// resolve must feel expensive, not snappy), holds, recedes. No WebGL in
// this film, so the opacity wrapper is safe.
const Phrase: React.FC<{ text: string; fontSize?: number }> = ({
  text,
  fontSize = 120,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <div
      style={{ position: "absolute", inset: 0, ...exitStyle(frame, durationInFrames) }}
    >
      <SoftBlurIn
        text={text}
        blur={14}
        fontSize={fontSize}
        color={INK}
        fontWeight={600}
        speed={1.5}
      />
    </div>
  );
};

// Beat 4 — the two-line phrase, tighter leading, slightly smaller. Each
// line is its own SoftBlurIn in a fixed-height row (its root is
// absolute-inset-0); the second row resolves a few frames later.
const TwoLinePhrase: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "stretch",
        justifyContent: "center",
        gap: 8,
        ...exitStyle(frame, durationInFrames),
      }}
    >
      <div style={{ position: "relative", height: 104 }}>
        <SoftBlurIn
          text="And one more"
          blur={14}
          fontSize={96}
          color={INK}
          fontWeight={600}
          speed={1.5}
        />
      </div>
      <div style={{ position: "relative", height: 104 }}>
        <Sequence from={6}>
          <SoftBlurIn
            text="thing"
            blur={14}
            fontSize={96}
            color={INK}
            fontWeight={600}
            speed={1.5}
          />
        </Sequence>
      </div>
    </div>
  );
};

// The reveal card: the Remocn lockup dead center with the two component
// names in mono under it. Enters on the fade-through curve and holds to
// the wrap — the punch is that the reverence was two animations all along.
const RevealCard: React.FC = () => {
  const frame = useCurrentFrame();
  const enterEasing = Easing.bezier(0.2, 0, 0, 1);
  const local = frame - 3;
  const opacity = interpolate(local, [0, 13], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: enterEasing,
  });
  const y = interpolate(local, [0, 13], [6, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: enterEasing,
  });
  const scale = interpolate(local, [0, 13], [0.99, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: enterEasing,
  });
  const blur = interpolate(local, [0, 13], [2, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: enterEasing,
  });
  const settled = local >= 13;
  const markSize = 96;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 0,
        ...(settled
          ? null
          : {
              opacity,
              transform: `translateY(${y}px) scale(${scale})`,
              filter: `blur(${blur}px)`,
            }),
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

export const Rc01AppleKeynoteDemo: React.FC = () => (
  <AbsoluteFill>
    <Backdrop
      fill={{ type: "color", value: "#000000" }}
      padding={0}
      radius={0}
      shadow="none"
    >
      <Sequence durationInFrames={60}>
        <Phrase text="Thinner" />
      </Sequence>
      <Sequence from={60} durationInFrames={60}>
        <Phrase text="Lighter" />
      </Sequence>
      <Sequence from={120} durationInFrames={60}>
        <Phrase text="Faster" />
      </Sequence>
      <Sequence from={180} durationInFrames={75}>
        <TwoLinePhrase />
      </Sequence>
      <Sequence from={255} durationInFrames={105}>
        <RevealCard />
      </Sequence>
    </Backdrop>
  </AbsoluteFill>
);
