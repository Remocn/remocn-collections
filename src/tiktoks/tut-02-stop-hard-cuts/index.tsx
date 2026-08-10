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
import { ShaderMeshGradient } from "@/components/remocn/shader-mesh-gradient";
import { focusPull } from "@/components/remocn/focus-pull";
import { rippleZoom } from "@/components/remocn/ripple-zoom";
import { SoftBlurIn } from "@/components/remocn/soft-blur-in";
import { MicroScaleFade } from "@/components/remocn/micro-scale-fade";

// TUT-02 — Stop using hard cuts (REM-53). "Micro-tutorials", ep. 2.
// The same two scenes, three times — the only variable is the half
// second between them. Pass 1 is a hard cut (reads as a mistake), pass 2
// a focus-pull (reads as intent), pass 3 a ripple-zoom (reads as a
// moment). One calm mesh backdrop never changes; scene A holds a full
// two seconds in every pass and the join lands on the identical frame,
// so the three cuts are directly comparable.
//
// f0–45 hook ("A → B") · passes at f45/f135/f225 (90f each, join at +60)
// · f315 takeaway stack · f362 lockup to the wrap.
export const TUT02_STOP_HARD_CUTS_DURATION = 390;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400"],
});

const DUR = TUT02_STOP_HARD_CUTS_DURATION;
const SANS = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const INK = "#f2f2f5";
const CARD_BG = "#16161d";
const CARD_BORDER = "rgba(255, 255, 255, 0.09)";
const ACCENT = "#8b8bf5";

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// One calm ground for the whole film, on the full-cosine clock.
const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const tMs = (2200 * (1 - Math.cos((2 * Math.PI * frame) / DUR))) / 2;
  const speed = frame <= 0 ? 0 : (tMs * 30) / (frame * 1000);
  return (
    <ShaderMeshGradient
      speed={speed}
      colors={["#101018", "#1c1c2a", "#26263a", "#141420"]}
      distortion={0.6}
      swirl={0.1}
    />
  );
};

// Scene A — the feature list. Rows fade up on the staggered-fade-up curve
// (the registry component pins a white stage — AE-05's find).
const FEATURES = ["Render in the cloud", "Ship in every size", "Loop forever"];
const SceneA: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          width: 820,
          borderRadius: 32,
          background: CARD_BG,
          border: `1px solid ${CARD_BORDER}`,
          padding: "56px 60px",
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: 52,
            color: INK,
            marginBottom: 40,
          }}
        >
          What you get
        </div>
        {FEATURES.map((f, i) => {
          const p = interpolate(frame, [6 + i * 4, 18 + i * 4], [0, 1], {
            ...clampOpts,
            easing: Easing.bezier(0.2, 0.8, 0.2, 1),
          });
          return (
            <div
              key={f}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                padding: "22px 0",
                borderTop: i === 0 ? "none" : `1px solid ${CARD_BORDER}`,
                fontFamily: SANS,
                fontSize: 36,
                color: "rgba(242, 242, 245, 0.85)",
                opacity: p,
                transform: `translateY(${(1 - p) * 14}px)`,
              }}
            >
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  background: ACCENT,
                  flexShrink: 0,
                }}
              />
              {f}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Scene B — the dashboard card, entering on the house spring, identical
// in all three passes.
const SceneB: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 30, stiffness: 320 } });
  const style =
    pop < 0.999
      ? { transform: `scale(${0.86 + 0.14 * pop})` }
      : undefined;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          width: 820,
          borderRadius: 32,
          background: CARD_BG,
          border: `1px solid ${CARD_BORDER}`,
          padding: "52px 60px",
          ...style,
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: 40,
            color: INK,
            marginBottom: 36,
          }}
        >
          Launch week
        </div>
        <div style={{ display: "flex", gap: 24, marginBottom: 36 }}>
          {[
            { label: "Views", value: "212k" },
            { label: "Follows", value: "4,180" },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                flex: 1,
                borderRadius: 20,
                border: `1px solid ${CARD_BORDER}`,
                padding: "24px 28px",
              }}
            >
              <div
                style={{
                  fontFamily: SANS,
                  fontSize: 26,
                  color: "rgba(242,242,245,0.55)",
                }}
              >
                {s.label}
              </div>
              <div
                style={{
                  fontFamily: SANS,
                  fontWeight: 600,
                  fontSize: 52,
                  color: INK,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {s.value}
              </div>
            </div>
          ))}
        </div>
        {[420, 610, 300].map((w, i) => (
          <div
            key={i}
            style={{
              height: 18,
              width: w,
              borderRadius: 9,
              background:
                i === 1 ? ACCENT : "rgba(255, 255, 255, 0.12)",
              marginBottom: 18,
            }}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// Bottom-third caption pill: fixed position across all passes — only the
// words change. Pass 1's verdict strikes itself out at the end (the
// registry strikethrough-replace pins a white stage, so the line is
// hand-drawn).
const CaptionPill: React.FC<{
  title: string;
  verdict: string;
  strikeAt?: number;
}> = ({ title, verdict, strikeAt }) => {
  const frame = useCurrentFrame();
  const verdictIn = interpolate(frame, [26, 38], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.2, 0.8, 0.2, 1),
  });
  const strike =
    strikeAt === undefined
      ? 0
      : interpolate(frame, [strikeAt, strikeAt + 8], [0, 1], clampOpts);
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top: "79%",
        borderRadius: 28,
        background: "rgba(8, 8, 14, 0.6)",
        padding: "32px 40px 36px",
      }}
    >
      <div style={{ position: "relative", height: 54 }}>
        <SoftBlurIn
          text={title}
          blur={8}
          fontSize={46}
          color={INK}
          fontWeight={600}
          speed={1.4}
        />
      </div>
      <div
        style={{
          marginTop: 12,
          textAlign: "center",
          fontFamily: SANS,
          fontSize: 32,
          color: "rgba(242, 242, 245, 0.7)",
          opacity: verdictIn,
          transform: `translateY(${(1 - verdictIn) * 10}px)`,
        }}
      >
        <span style={{ position: "relative", padding: "0 6px" }}>
          {verdict}
          {strike > 0 && (
            <span
              style={{
                position: "absolute",
                left: 0,
                top: "52%",
                height: 3,
                width: `${strike * 100}%`,
                background: "#f87171",
                borderRadius: 2,
              }}
            />
          )}
        </span>
      </div>
    </div>
  );
};

// The hook: the promise, with scene A ghosted behind it.
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const exitP = interpolate(frame, [38, 45], [0, 1], {
    ...clampOpts,
    easing: Easing.in(Easing.quad),
  });
  return (
    <AbsoluteFill style={exitP > 0 ? { opacity: 1 - exitP } : undefined}>
      <AbsoluteFill style={{ opacity: 0.1 }}>
        <SceneA />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "36%",
          textAlign: "center",
          fontFamily: MONO,
          fontWeight: 600,
          fontSize: 130,
          color: INK,
          filter: "drop-shadow(0 2px 20px rgba(0, 0, 0, 0.6))",
        }}
      >
        {"A → B"}
      </div>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: "50%",
          height: 200,
          filter: "drop-shadow(0 2px 12px rgba(0, 0, 0, 0.6))",
        }}
      >
        <SoftBlurIn
          text="Same two scenes. Three times"
          blur={10}
          fontSize={46}
          color="rgba(242, 242, 245, 0.85)"
          fontWeight={400}
          speed={1.1}
        />
      </div>
    </AbsoluteFill>
  );
};

// The three passes. Join lands at local f60 in every one.
const PassHardCut: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={60}>
      <SceneA />
    </Sequence>
    <Sequence from={60}>
      <SceneB />
    </Sequence>
    <CaptionPill
      title="1. Hard cut"
      verdict="reads as a mistake"
      strikeAt={80}
    />
  </AbsoluteFill>
);

const PassWith: React.FC<{
  title: string;
  verdict: string;
  presentation: ReturnType<typeof focusPull>;
}> = ({ title, verdict, presentation }) => (
  <AbsoluteFill>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={73}>
        <SceneA />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={presentation}
        timing={linearTiming({ durationInFrames: 26 })}
      />
      <TransitionSeries.Sequence durationInFrames={43}>
        <SceneB />
      </TransitionSeries.Sequence>
    </TransitionSeries>
    <CaptionPill title={title} verdict={verdict} />
  </AbsoluteFill>
);

// Takeaway: the three joins recapped, the hard cut dimmed.
const Takeaway: React.FC = () => {
  const frame = useCurrentFrame();
  const rows = [
    { label: "1  hard cut", verdict: "a mistake", dim: true },
    { label: "2  focus-pull", verdict: "intent", dim: false },
    { label: "3  ripple-zoom", verdict: "a moment", dim: false },
  ];
  const fadeAll = interpolate(frame, [40, 47], [1, 0], {
    ...clampOpts,
    easing: Easing.bezier(0.64, 0, 0.78, 0),
  });
  if (fadeAll <= 0) return null;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeAll }}>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: "20%",
          height: 140,
        }}
      >
        <MicroScaleFade
          text="A cut is a decision. Make one"
          fontSize={56}
          color={INK}
          fontWeight={600}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 130,
          right: 130,
          top: "34%",
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        {rows.map((row, i) => {
          const p = interpolate(frame, [8 + i * 4, 18 + i * 4], [0, 1], {
            ...clampOpts,
            easing: Easing.bezier(0.2, 0.8, 0.2, 1),
          });
          return (
            <div
              key={row.label}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderRadius: 22,
                background: "rgba(8, 8, 14, 0.6)",
                padding: "26px 34px",
                fontFamily: MONO,
                fontSize: 33,
                color: row.dim
                  ? "rgba(242, 242, 245, 0.38)"
                  : "rgba(242, 242, 245, 0.92)",
                opacity: p,
                transform: `translateX(${(1 - p) * 32}px)`,
              }}
            >
              <span>{row.label}</span>
              <span
                style={{
                  textDecoration: row.dim ? "line-through" : "none",
                }}
              >
                {row.verdict}
              </span>
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: "72%",
          textAlign: "center",
          fontFamily: SANS,
          fontSize: 36,
          color: "rgba(242, 242, 245, 0.7)",
          opacity: interpolate(frame, [30, 40], [0, 1], clampOpts),
        }}
      >
        Save this for your next launch
      </div>
    </div>
  );
};

// The series sign-off.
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

export const Tut02StopHardCutsDemo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#101018" }}>
    <Backdrop />
    <Sequence durationInFrames={45}>
      <Hook />
    </Sequence>
    <Sequence from={45} durationInFrames={90}>
      <PassHardCut />
    </Sequence>
    <Sequence from={135} durationInFrames={90}>
      <PassWith
        title="2. focus-pull"
        verdict="reads as intent"
        presentation={focusPull()}
      />
    </Sequence>
    <Sequence from={225} durationInFrames={90}>
      <PassWith
        title="3. ripple-zoom"
        verdict="reads as a moment"
        presentation={rippleZoom({
          colors: ["#c9c9d6", "#8f8f9a", "#ffffff"],
          colorBack: "#101018",
        })}
      />
    </Sequence>
    <Sequence from={315} durationInFrames={47}>
      <Takeaway />
    </Sequence>
    <Sequence from={362}>
      <Lockup />
    </Sequence>
  </AbsoluteFill>
);
