import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { Hologram } from "@/components/remocn/hologram";
import { SoftBlurIn } from "@/components/remocn/soft-blur-in";
import { GlassCodeBlock } from "@/components/remocn/glass-code-block";
import { Typewriter } from "@/components/remocn/typewriter";

// AE-08 — Hologram (REM-62). "This is not After Effects", episode 8.
//
// The argument is a wrapper: identical card markup, one component around it,
// a completely different image. So the film's whole job is to switch that
// wrapper off for thirty frames in the middle and let the contrast land.
//
// hologram is a canvas FILTER, so [canvas-filter-constraints] apply: only
// one may be mounted at a time and no transition may overlap it, which is
// why every join here is a hard cut. Inside its capture subtree the card is
// paint-only — transforms are fine (proven in RC-05), CSS filters and blend
// modes are not.
export const AE08_HOLOGRAM_DURATION = 240;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "600"],
});

const SANS_STACK = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;

const BLACK = "#000000";
const CARD_BG = "#0d0e13";
const LINE = "rgba(255, 255, 255, 0.16)";
const TEXT = "#e8eaf0";
const MUTED = "rgba(232, 234, 240, 0.5)";
const TINT = "#63e8ff";

const HOOK_TEXT = "one wrapper component";
const PLAIN_TEXT = "same card";
const INSTALL_CMD = "npx shadcn add @remocn/hologram";

const PLAIN_AT = 90;
const BACK_AT = 120;
const REVEAL_AT = 135;
const OUTRO_AT = 210;

// The hologram's own clock: the shader's flicker breathes on a 15-frame
// sine, so a 240-frame film wraps with that phase continuous. Every beat
// that mounts the filter therefore has to see the FILM frame, not a beat
// local one — hence RootClock below.
const FLICKER_PERIOD = 15;

const CODE = `export const Scene = () => (
  <AbsoluteFill className="bg-black">
    <Hologram intensity={0.85}>
      <ProductCard />
    </Hologram>
  </AbsoluteFill>
);`;

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// Mounts children only during [from, from + duration) but hands them the
// composition's own frame, so the hologram's flicker phase and the card's
// drift stay on one continuous clock across every hard cut — including the
// wrap, where 240 is a whole number of flicker periods.
const RootClock: React.FC<{
  from: number;
  duration?: number;
  children: React.ReactNode;
}> = ({ from, duration, children }) => (
  <Sequence from={from} durationInFrames={duration} layout="none">
    <Sequence from={-from} layout="none">
      {children}
    </Sequence>
  </Sequence>
);

// The card the whole film is about. Dark fill, light strokes and one bright
// button — the shader paints tint × luminance, so a wireframe-ish card
// becomes glowing lines while a solid white one would just become a slab.
const ProductCard: React.FC = () => {
  const frame = useCurrentFrame();
  // Under 25px of drift, on a full-film period so it comes home at the wrap.
  const t = (2 * Math.PI * frame) / AE08_HOLOGRAM_DURATION;
  const x = Math.sin(t) * 6;
  const y = Math.cos(t * 1.5) * 9;
  return (
    <AbsoluteFill
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: 720,
          borderRadius: 32,
          backgroundColor: CARD_BG,
          border: `1px solid ${LINE}`,
          padding: 44,
          fontFamily: SANS_STACK,
          transform: `translate(${x}px, ${y}px)`,
        }}
      >
        {/* Product image plate — a stroked mark rather than a photo, so the
            filter has edges to find. */}
        <div
          style={{
            height: 380,
            borderRadius: 22,
            border: `1px solid ${LINE}`,
            backgroundColor: "rgba(255, 255, 255, 0.03)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 40,
          }}
        >
          <svg width={200} height={200} viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="34" stroke={TEXT} strokeWidth="2" />
            <path d="M50 16 L50 84 M16 50 L84 50" stroke={TEXT} strokeWidth="2" />
            <rect
              x="30"
              y="30"
              width="40"
              height="40"
              stroke={TEXT}
              strokeWidth="2"
            />
          </svg>
        </div>

        <div style={{ fontSize: 30, color: MUTED, marginBottom: 10 }}>
          Flagship
        </div>
        <div
          style={{
            fontSize: 56,
            fontWeight: 600,
            color: TEXT,
            letterSpacing: "-0.02em",
            marginBottom: 26,
          }}
        >
          Aurora Pro
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 34,
          }}
        >
          <span style={{ fontSize: 46, fontWeight: 600, color: TEXT }}>
            $249
          </span>
          <span style={{ fontSize: 28, color: MUTED }}>In stock</span>
        </div>

        <div
          style={{
            height: 92,
            borderRadius: 18,
            backgroundColor: TEXT,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 34,
            fontWeight: 600,
            color: CARD_BG,
          }}
        >
          Add to cart
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Two flickers in four seconds, both irregular and both short — a hologram
// that strobes reads as a filter, one that stutters twice reads as a
// projection struggling to hold.
const FLICKS = [52, 54, 77];

const HologramCard: React.FC = () => {
  const frame = useCurrentFrame();
  const flicking = FLICKS.some((f) => frame >= f && frame < f + 2);
  return (
    <Hologram
      intensity={flicking ? 0.3 : 0.9}
      glow={flicking ? 0.4 : 1.05}
      ghost={1}
      flicker={1}
      tint={TINT}
    >
      <AbsoluteFill style={{ backgroundColor: BLACK }}>
        <ProductCard />
      </AbsoluteFill>
    </Hologram>
  );
};

const Caption: React.FC<{ text: string; from?: number }> = ({
  text,
  from = 0,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - from, [0, 12], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1560,
        display: "flex",
        justifyContent: "center",
        opacity: p,
        transform: `translateX(${interpolate(p, [0, 1], [18, 0])}px)`,
      }}
    >
      <span
        style={{
          fontFamily: SANS_STACK,
          fontSize: 44,
          fontWeight: 600,
          color: "#fafafa",
          letterSpacing: "-0.02em",
        }}
      >
        {text}
      </span>
    </div>
  );
};

// The reveal: the wrapper itself, on black, hard-cut in.
const RevealScene: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: BLACK }}>
    <Sequence from={2} layout="none">
      <AbsoluteFill>
        <GlassCodeBlock
          code={CODE}
          title="scene.tsx"
          width={900}
          height={560}
          fontSize={36}
          aura={false}
          glassColor="rgba(10, 12, 18, 0.6)"
        />
      </AbsoluteFill>
    </Sequence>
    <Sequence from={33} layout="none">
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
          color="#9fe9f7"
          fontWeight={500}
          className="font-mono!"
        />
      </div>
    </Sequence>
  </AbsoluteFill>
);

// The remocn mark — the R letterform inlined from remocn-new-logo so the
// outro lockup needs no asset fetch.
const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

// The sign-off rides OVER the filter's output, never inside its capture —
// it is the one thing in the frame that is not being projected.
const OutroLockup: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - from, [0, 16], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const fontSize = 92;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1500,
        display: "flex",
        justifyContent: "center",
        opacity: p,
        transform: `translateX(${interpolate(p, [0, 1], [22, 0])}px)`,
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
            <path d={R_PATH} fill="#fafafa" />
          </svg>
        </div>
        <span
          style={{
            lineHeight: 1,
            fontFamily: SANS_STACK,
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

export const Ae08HologramDemo: React.FC = () => {
  // The film length must stay a whole number of flicker periods or the wrap
  // shows a jump in the projection's breathing.
  if (AE08_HOLOGRAM_DURATION % FLICKER_PERIOD !== 0) {
    throw new Error("ae-08: duration must be a multiple of the flicker period");
  }
  return (
    <AbsoluteFill style={{ backgroundColor: BLACK }}>
      {/* HOOK + FLICKER — the card is already a hologram on frame one. */}
      <RootClock from={0} duration={PLAIN_AT}>
        <HologramCard />
        <Sequence from={6} durationInFrames={PLAIN_AT - 6} layout="none">
          <div
            style={{
              position: "absolute",
              left: 60,
              right: 60,
              top: 1420,
              height: 200,
            }}
          >
            <SoftBlurIn
              text={HOOK_TEXT}
              blur={12}
              fontSize={46}
              color="#fafafa"
              fontWeight={600}
              speed={1.3}
            />
          </div>
        </Sequence>
      </RootClock>

      {/* PLAIN — the wrapper is off. Genuinely flat: no glow, no shadow
          tricks, the same markup and nothing else. */}
      <Sequence
        from={PLAIN_AT}
        durationInFrames={BACK_AT - PLAIN_AT}
        layout="none"
      >
        <AbsoluteFill style={{ backgroundColor: BLACK }}>
          <RootClock from={0}>
            <ProductCard />
          </RootClock>
        </AbsoluteFill>
        <Caption text={PLAIN_TEXT} from={2} />
      </Sequence>

      {/* BACK ON — hard cut, the projector re-ignites. */}
      <RootClock from={BACK_AT} duration={REVEAL_AT - BACK_AT}>
        <HologramCard />
      </RootClock>

      {/* REVEAL — the wrapper itself. */}
      <Sequence
        from={REVEAL_AT}
        durationInFrames={OUTRO_AT - REVEAL_AT}
        layout="none"
      >
        <RevealScene />
      </Sequence>

      {/* LOOP-OUT — back on the card, on the film's own clock, so the last
          frame hands the first one a continuous projection. */}
      <RootClock from={OUTRO_AT}>
        <HologramCard />
      </RootClock>
      <Sequence from={OUTRO_AT} layout="none">
        <OutroLockup from={4} />
      </Sequence>
    </AbsoluteFill>
  );
};
