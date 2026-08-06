import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import {
  TransitionSeries,
  linearTiming,
  springTiming,
  type TransitionPresentation,
  type TransitionTiming,
} from "@remotion/transitions";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { ShaderGrainGradient } from "@/components/remocn/shader-grain-gradient";
import { ShaderSmokeRing } from "@/components/remocn/shader-smoke-ring";
import { zoomBlur } from "@/components/remocn/zoom-blur";
import { focusPull } from "@/components/remocn/focus-pull";
import { pushThrough } from "@/components/remocn/push-through";
import { smokeDissolve } from "@/components/remocn/smoke-dissolve";
import { whipPan } from "@/components/remocn/whip-pan";
import { PerCharacterRise } from "@/components/remocn/per-character-rise";

// TUT-01 — 5 expensive transitions (REM-49). "Micro-tutorials", ep. 1.
// The lesson: a transition is a sentence connector — match the cut to
// what changed. Five live demos over one constant grain backdrop, always
// the same two cards, so the only variable is the cut itself.
//
// Each demo runs in its OWN TransitionSeries: smoke-dissolve pins its
// shader field at p=1 for the entering scene's whole life, and a chained
// series would carry that opaque field across the next beat, freezing the
// shared backdrop. Per-beat series unmount it with the beat.
//
// f0–45 hook (frozen mid-smoke still + title) · five 60f beats from f45 ·
// f345 takeaway recap · lockup holds to the wrap. The backdrop runs the
// full-cosine clock, so the ground is identical at both ends.
export const TUT01_FIVE_TRANSITIONS_DURATION = 420;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400"],
});

const DUR = TUT01_FIVE_TRANSITIONS_DURATION;
const PEAK_MS = 3000;
const SANS = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SMOKE = ["#cdc6e0", "#8f88ae"];

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// The constant ground — nothing about it changes between beats.
const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const tMs = (PEAK_MS * (1 - Math.cos((2 * Math.PI * frame) / DUR))) / 2;
  const speed = frame <= 0 ? 0 : (tMs * 30) / (frame * 1000);
  return (
    <ShaderGrainGradient
      speed={speed}
      colors={["#3a3a52", "#4a4a68", "#5a5a7e"]}
      colorBack="#12121a"
      softness={0.6}
      intensity={0.2}
      noise={0.15}
    />
  );
};

// The same two cards in every demo — the cut is the only variable.
const CardShell: React.FC<{
  bg: string;
  bar: string;
  ink: string;
  letter: string;
}> = ({ bg, bar, ink, letter }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    <div
      style={{
        width: 760,
        height: 940,
        borderRadius: 36,
        background: bg,
        boxShadow: "0 30px 80px rgba(0, 0, 0, 0.35)",
        padding: 48,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ display: "flex", gap: 12, marginBottom: 44 }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: 16,
              height: 16,
              borderRadius: "50%",
              background: bar,
            }}
          />
        ))}
      </div>
      {[420, 560, 340, 480].map((w, i) => (
        <div
          key={i}
          style={{
            width: w,
            height: 26,
            borderRadius: 13,
            background: bar,
            marginBottom: 26,
          }}
        />
      ))}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "flex-end",
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: 260,
          lineHeight: 1,
          color: ink,
        }}
      >
        {letter}
      </div>
    </div>
  </AbsoluteFill>
);

const CardA: React.FC = () => (
  <CardShell bg="#f6f5f2" bar="#d8d5cd" ink="#1e1b4b" letter="A" />
);
const CardB: React.FC = () => (
  <CardShell bg="#1e1b4b" bar="#3b3670" ink="#c7d2fe" letter="B" />
);

// One demo beat: A holds, the beat's transition cuts to B, the numbered
// caption lands and its use-case line follows 6 frames later — never
// simultaneously.
type Beat = {
  label: string;
  use: string;
  t: number;
  // the five factories carry different prop generics — erase them here
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  presentation: () => TransitionPresentation<any>;
  timing: (t: number) => TransitionTiming;
};

const BEATS: Beat[] = [
  {
    label: "01 zoom-blur",
    use: "when energy jumps",
    t: 20,
    presentation: () => zoomBlur({ blur: 10 }),
    timing: (t) => springTiming({ durationInFrames: t, config: { damping: 26 } }),
  },
  {
    label: "02 focus-pull",
    use: "when attention moves",
    t: 28,
    presentation: () => focusPull(),
    timing: (t) => linearTiming({ durationInFrames: t }),
  },
  {
    label: "03 push-through",
    use: "when you go deeper",
    t: 24,
    presentation: () => pushThrough(),
    timing: (t) => linearTiming({ durationInFrames: t }),
  },
  {
    label: "04 smoke-dissolve",
    use: "when time passes",
    t: 34,
    presentation: () => smokeDissolve({ colorBack: "#12121a", colors: SMOKE }),
    timing: (t) => linearTiming({ durationInFrames: t }),
  },
  {
    label: "05 whip-pan",
    use: "when you change subject",
    t: 12,
    presentation: () => whipPan({ direction: "left" }),
    timing: (t) => linearTiming({ durationInFrames: t }),
  },
];

// Caption pill over its own scrim — sound-off contrast without competing
// with the demo.
const BeatCaption: React.FC<{ label: string; use: string }> = ({
  label,
  use,
}) => {
  const frame = useCurrentFrame();
  const subIn = interpolate(frame, [10, 22], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.2, 0.8, 0.2, 1),
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top: "79%",
        borderRadius: 28,
        background: "rgba(10, 10, 16, 0.55)",
        padding: "34px 40px 38px",
      }}
    >
      <div style={{ position: "relative", height: 56 }}>
        <Sequence from={4}>
          <PerCharacterRise
            text={label}
            fontSize={48}
            color="#ffffff"
            fontWeight={600}
            distance={22}
          />
        </Sequence>
      </div>
      <div
        style={{
          marginTop: 12,
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 400,
          fontSize: 32,
          color: "rgba(255, 255, 255, 0.72)",
          opacity: subIn,
          transform: `translateY(${(1 - subIn) * 10}px)`,
        }}
      >
        {use}
      </div>
    </div>
  );
};

// Beats chain: each one opens on the card the previous beat ended with
// (A→B, B→A, A→B, …) — resetting to A every time read as a glitch.
const DemoBeat: React.FC<{ beat: Beat; flip: boolean }> = ({ beat, flip }) => {
  const From = flip ? CardB : CardA;
  const To = flip ? CardA : CardB;
  return (
    <AbsoluteFill>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={22 + beat.t}>
          <From />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={beat.presentation()}
          timing={beat.timing(beat.t)}
        />
        <TransitionSeries.Sequence durationInFrames={38}>
          <To />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <BeatCaption label={beat.label} use={beat.use} />
    </AbsoluteFill>
  );
};

// The hook: a card caught half-dissolved in FROZEN smoke (the ring shader
// at speed 0), the title rising over it — the viewer lands inside the
// payoff. The whole block zooms out through blur into demo 01.
const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const exitP = interpolate(frame, [37, 45], [0, 1], {
    ...clampOpts,
    easing: Easing.in(Easing.quad),
  });
  return (
    <AbsoluteFill
      style={
        exitP > 0
          ? {
              opacity: 1 - exitP,
              transform: `scale(${1 + exitP * 0.18})`,
              filter: `blur(${exitP * 10}px)`,
            }
          : undefined
      }
    >
      {/* The smoke field is opaque (children render above it in the real
          transition) — so the card sits ON TOP, frozen mid-dissolve. */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <ShaderSmokeRing
          speed={0}
          colorBack="#12121a"
          colors={SMOKE}
          radius={0.55}
          scale={1.6}
          thickness={1.3}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          opacity: 0.55,
          transform: "scale(0.78)",
          filter: "blur(5px)",
        }}
      >
        <CardA />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: "9%",
          filter: "drop-shadow(0 2px 16px rgba(0, 0, 0, 0.6))",
        }}
      >
        <div style={{ position: "relative", height: 80 }}>
          <PerCharacterRise
            text="5 transitions"
            fontSize={68}
            color="#ffffff"
            fontWeight={600}
          />
        </div>
        <div style={{ position: "relative", height: 80 }}>
          <Sequence from={5}>
            <PerCharacterRise
              text="that look expensive"
              fontSize={68}
              color="#ffffff"
              fontWeight={600}
            />
          </Sequence>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Takeaway: the five-line recap (hand-rolled — the registry check-list is
// the paper stop-motion kit and would break this film's smooth world),
// the CTA, then everything hands the frame to the lockup.
const RECAP = BEATS.map((b) => `${b.label} · ${b.use.replace("when ", "")}`);

const TakeawayScene: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeAll = interpolate(frame, [38, 48], [1, 0], {
    ...clampOpts,
    easing: Easing.bezier(0.64, 0, 0.78, 0),
  });
  const titleIn = interpolate(frame, [2, 14], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.2, 0.8, 0.2, 1),
  });
  const ctaIn = interpolate(frame, [26, 36], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.quad),
  });
  return (
    <AbsoluteFill>
      {fadeAll > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: fadeAll }}>
          <div
            style={{
              position: "absolute",
              left: 60,
              right: 60,
              top: "17%",
              textAlign: "center",
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: 60,
              color: "#ffffff",
              opacity: titleIn,
              transform: `translateY(${(1 - titleIn) * -30}px)`,
              filter: "drop-shadow(0 2px 14px rgba(0, 0, 0, 0.5))",
            }}
          >
            Match the cut to the change
          </div>
          <div
            style={{
              position: "absolute",
              left: 120,
              right: 120,
              top: "31%",
              display: "flex",
              flexDirection: "column",
              gap: 26,
            }}
          >
            {RECAP.map((line, i) => {
              const rowIn = interpolate(
                frame,
                [6 + i * 4, 16 + i * 4],
                [0, 1],
                { ...clampOpts, easing: Easing.bezier(0.2, 0.8, 0.2, 1) },
              );
              return (
                <div
                  key={line}
                  style={{
                    borderRadius: 22,
                    background: "rgba(10, 10, 16, 0.55)",
                    padding: "24px 34px",
                    fontFamily: MONO,
                    fontSize: 33,
                    color: "rgba(255, 255, 255, 0.92)",
                    opacity: rowIn,
                    transform: `translateX(${(1 - rowIn) * 32}px)`,
                  }}
                >
                  {line}
                </div>
              );
            })}
          </div>
          <div
            style={{
              position: "absolute",
              left: 60,
              right: 60,
              top: "78%",
              textAlign: "center",
              fontFamily: SANS,
              fontWeight: 400,
              fontSize: 36,
              color: "rgba(255, 255, 255, 0.75)",
              opacity: ctaIn,
              filter: "drop-shadow(0 2px 12px rgba(0, 0, 0, 0.5))",
            }}
          >
            Save this for your next launch
          </div>
        </div>
      )}
      <Sequence from={46}>
        <LockupOutro />
      </Sequence>
    </AbsoluteFill>
  );
};

// The series sign-off on the fade-through curve, bare, held to the wrap.
const LockupOutro: React.FC = () => {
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
  const markSize = 100;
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
        filter: "drop-shadow(0 2px 16px rgba(0, 0, 0, 0.55))",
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

export const Tut01FiveTransitionsDemo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#12121a" }}>
    <Backdrop />
    <Sequence durationInFrames={45}>
      <HookScene />
    </Sequence>
    {BEATS.map((beat, i) => (
      <Sequence key={beat.label} from={45 + i * 60} durationInFrames={60}>
        <DemoBeat beat={beat} flip={i % 2 === 1} />
      </Sequence>
    ))}
    <Sequence from={345} durationInFrames={75}>
      <TakeawayScene />
    </Sequence>
  </AbsoluteFill>
);
