import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { ShaderGemSmoke } from "@/components/remocn/shader-gem-smoke";
import { BottomUpLetters } from "@/components/remocn/bottom-up-letters";
import { focusPull } from "@/components/remocn/focus-pull";

// ENG-02 — AE, Premiere, or code? (REM-55). "Engagement bait", episode 2.
// f0–228 one continuous gem-smoke bloom: the title builds over it, three
// lettered option cards slide in one per beat and fall away in reverse —
// hard cut to a black poster slamming "NO" in huge type — then a focus-pull
// racks out onto the shader alone, and the tail runs it up to one tick
// before f0, the lockup riding the gem to the wrap.
export const ENG02_AE_PREMIERE_OR_CODE_DURATION = 330;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400"],
});

const TITLE_TEXT = "How was this made?";

// Shader speed at the loop seam — constant through the whole main scene, so
// the wrap is velocity-continuous and nothing competes with the cards.
const SEAM_SPEED = 0.5;
const PULL_FRAMES = 30;
const TAIL_SCENE = 76;

// The flex: a faceted diamond silhouette full of slow volumetric smoke in
// jewel tones. shape="diamond" is the shader's built-in gem — no logo, no
// label; the first three seconds have to read as a paid template.
// colorInner overrides the default's white-hot core ("#fafaf5") with dark
// glass, the fluorescent-preset trick — the smoke stays saturated and the
// centered title/lockup keep their contrast over the crown.
const GEM = {
  colorBack: "#07070c",
  colorInner: "#0b0a14",
  colors: ["#3d2bd8", "#9b1fd0", "#0d9488"],
  shape: "diamond" as const,
  size: 0.82,
};

const OPTIONS = [
  { letter: "A", label: "After Effects", enter: 90, exit: 216 },
  { letter: "B", label: "Premiere", enter: 112, exit: 210 },
  { letter: "C", label: "Code", enter: 134, exit: 204 },
];
const CARD_TOPS = [780, 930, 1080];

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// Title: bottom-up letters sell the craft, then the line clears with the
// house blur-out-up exit on its own bounded box before the first card lands.
const TitleLine: React.FC = () => {
  const frame = useCurrentFrame();
  const exiting = frame >= 64;
  const exitEasing = Easing.bezier(0.64, 0, 0.78, 0);
  const opacity = interpolate(frame, [64, 78], [1, 0], {
    ...clampOpts,
    easing: exitEasing,
  });
  const y = interpolate(frame, [64, 78], [0, -14], {
    ...clampOpts,
    easing: exitEasing,
  });
  const blur = interpolate(frame, [64, 78], [0, 8], {
    ...clampOpts,
    easing: exitEasing,
  });
  return (
    <div
      style={{
        // Center of the box sits at ~38% height — over the gem's crown,
        // clear of the card zone below.
        position: "absolute",
        left: 40,
        right: 40,
        top: 0,
        height: "76%",
        filter: exiting
          ? `blur(${blur}px) drop-shadow(0 2px 16px rgba(0, 0, 0, 0.55))`
          : "drop-shadow(0 2px 16px rgba(0, 0, 0, 0.55))",
        ...(exiting
          ? {
              opacity,
              transform: `translateY(${y}px)`,
            }
          : null),
      }}
    >
      <BottomUpLetters
        text={TITLE_TEXT}
        fontSize={64}
        color="#fafafa"
        fontWeight={600}
        speed={1.2}
      />
    </div>
  );
};

// One option card. Entry is the short-slide-right move — same distance and
// easing for all three, only the delay changes (the Sequence handles the
// delay, so entry maths live on local frames). The exit runs the move in
// reverse, staggered C → B → A, so the stack falls away newest-first into
// the focus-pull.
const OptionCard: React.FC<{
  letter: string;
  label: string;
  top: number;
  exitLocal: number;
}> = ({ letter, label, top, exitLocal }) => {
  const frame = useCurrentFrame();
  const easing = Easing.bezier(0.2, 0.8, 0.2, 1);
  const enterX = interpolate(frame, [0, 16], [-28, 0], {
    ...clampOpts,
    easing,
  });
  const enterBlur = interpolate(frame, [0, 16], [1.2, 0], {
    ...clampOpts,
    easing,
  });
  const enterOpacity = interpolate(frame, [0, 6], [0, 1], clampOpts);
  const exiting = frame >= exitLocal;
  const exitOpacity = interpolate(frame, [exitLocal, exitLocal + 12], [1, 0], {
    ...clampOpts,
    easing: Easing.in(Easing.quad),
  });
  const exitX = interpolate(frame, [exitLocal, exitLocal + 12], [0, -20], {
    ...clampOpts,
    easing: Easing.in(Easing.quad),
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        top,
        // Entry blur merges with the standing contrast shadow in one
        // filter, so the shadow never drops out mid-move.
        filter:
          enterBlur > 0.02 && !exiting
            ? `blur(${enterBlur}px) drop-shadow(0 2px 16px rgba(0, 0, 0, 0.45))`
            : "drop-shadow(0 2px 16px rgba(0, 0, 0, 0.45))",
        opacity: exiting ? exitOpacity : enterOpacity,
        transform: `translateX(${exiting ? exitX : enterX}px)`,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "baseline",
          gap: "0.55em",
          padding: "30px 44px",
          borderRadius: 24,
          backgroundColor: "rgba(9, 9, 14, 0.62)",
          border: "1px solid rgba(255, 255, 255, 0.10)",
          fontSize: 46,
          letterSpacing: "-0.02em",
          fontFamily:
            "var(--font-geist-sans), -apple-system, BlinkMacSystemFont, sans-serif",
        }}
      >
        <span style={{ color: "#fafafa", fontWeight: 700 }}>{letter}</span>
        <span style={{ color: "rgba(255, 255, 255, 0.45)", fontWeight: 400 }}>
          ·
        </span>
        <span style={{ color: "#fafafa", fontWeight: 500 }}>{label}</span>
      </div>
    </div>
  );
};

// f0–228: the whole question on one unbroken shader. Nothing but the gem
// moves while the cards are up; the stack falls away in reverse and the
// scene ends on twelve clean gem frames before the punch.
const MainScene: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#07070c" }}>
      <ShaderGemSmoke speed={SEAM_SPEED} {...GEM} />
      <Sequence from={10} durationInFrames={80}>
        <TitleLine />
      </Sequence>
      {OPTIONS.map((option, i) => (
        <Sequence key={option.letter} from={option.enter}>
          <OptionCard
            letter={option.letter}
            label={option.label}
            top={CARD_TOPS[i]}
            exitLocal={option.exit - option.enter}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// The punchline: hard cut to a black poster and "NO" slams in, huge. One
// word, one stamp — scale drops onto the frame with no bounce (house
// physics) and holds until the focus-pull racks it away.
const NoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const easing = Easing.out(Easing.cubic);
  const scale = interpolate(frame, [2, 9], [1.5, 1], {
    ...clampOpts,
    easing,
  });
  const opacity = interpolate(frame, [2, 6], [0, 1], clampOpts);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07070c",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <span
        style={{
          fontSize: 420,
          fontWeight: 700,
          letterSpacing: "-0.04em",
          color: "#fafafa",
          lineHeight: 1,
          fontFamily:
            "var(--font-geist-sans), -apple-system, BlinkMacSystemFont, sans-serif",
          opacity,
          transform: `scale(${scale})`,
        }}
      >
        NO
      </span>
    </AbsoluteFill>
  );
};

// The remocn mark — the R letterform inlined from remocn-new-logo so the
// outro lockup needs no asset fetch.
const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

// The series sign-off: every TikTok ends on this lockup, entering on the
// x-axis inside its own bounded box over the still-breathing gem.
const OutroLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const enterEasing = Easing.bezier(0.22, 1, 0.36, 1);
  const p = interpolate(frame, [0, 18], [0, 1], {
    ...clampOpts,
    easing: enterEasing,
  });
  const x = interpolate(p, [0, 1], [28, 0]);
  const blur = interpolate(p, [0, 1], [10, 0]);
  const fontSize = 108;
  const markH = fontSize;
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
        opacity: p,
        transform: `translateX(${x}px)`,
        filter: `blur(${blur}px) drop-shadow(0 2px 16px rgba(0, 0, 0, 0.55))`,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-end" }}>
        <div style={{ marginBottom: Math.round(fontSize * 0.115) }}>
          <svg
            viewBox={R_VIEWBOX}
            width={markH * R_RATIO}
            height={markH}
            style={{ display: "block" }}
          >
            <path d={R_PATH} fill="#fafafa" />
          </svg>
        </div>
        <span
          style={{
            lineHeight: 1,
            fontFamily: `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`,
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

// The loop tail runs the shader backward-adjacent to zero: shader time is
// (frame − TAIL_SCENE)/fps · SEAM_SPEED, so the last rendered frame sits
// one tick before f0's time 0 — the focus-pull lands on the same bloom
// phase that opens the video, and the cut to f0 is a shader that never
// stopped moving.
const LoopTailScene: React.FC = () => {
  const frame = useCurrentFrame();
  const speed =
    frame <= 0 ? 0 : (SEAM_SPEED * (frame - TAIL_SCENE)) / frame;
  return (
    <AbsoluteFill style={{ backgroundColor: "#07070c" }}>
      <ShaderGemSmoke speed={speed} {...GEM} />
      <Sequence from={PULL_FRAMES + 4}>
        <OutroLockup />
      </Sequence>
    </AbsoluteFill>
  );
};

export const Eng02AePremiereOrCodeDemo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#07070c" }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={228}>
          <MainScene />
        </TransitionSeries.Sequence>
        {/* hard cut — the answer lands as a slam, not a reveal */}
        <TransitionSeries.Sequence durationInFrames={56}>
          <NoScene />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={focusPull({ blur: 18 })}
          timing={linearTiming({ durationInFrames: PULL_FRAMES })}
        />
        <TransitionSeries.Sequence durationInFrames={TAIL_SCENE}>
          <LoopTailScene />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
