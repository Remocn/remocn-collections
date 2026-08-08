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
import { MicroScaleFade } from "@/components/remocn/micro-scale-fade";
import { PerCharacterRise } from "@/components/remocn/per-character-rise";
import { RollingNumber } from "@/components/remocn/rolling-number";

// ENG-05 — How many frames? (REM-69). "Engagement bait", episode 5.
//
// The whole video is a quiz, so the answer has to be TRUE. `per-character-rise`
// runs each character over 21 frames and staggers them 1 frame apart, which
// means its real duration is 21 + (n - 1) — a function of the string, not a
// number anyone gets to pick. The brief's "24 frames" is therefore only
// correct for a four-character headline, so the specimen is "Ship" and the
// answer is COMPUTED from the component's own constants below. Change the
// word and the reveal changes with it; nothing here is asserted.
//
// The same component instance plays three times — frozen mid-rise, at full
// speed, and at speed 0.16 — and the only prop that differs is `speed`. That
// is what makes the slow-mo admissible as evidence.
//
// f0 frozen at its 8th frame · f45 full speed · f90 the slow-mo that is the
// whole video · f255 the count · f330 full speed again under the answer.
export const ENG05_HOW_MANY_FRAMES_DURATION = 420;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "700"],
});

const SANS_STACK = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;

const STAGE = "#0b0b0e";
const WHITE = "#fafafa";
const DIM = "rgba(250, 250, 250, 0.55)";
const ACCENT = "#c3e88d";

// per-character-rise's internals, transcribed. The film's answer is derived
// from these two numbers and the headline's length.
const CHAR_FRAMES = 21;
const STAGGER = 1;
const HEADLINE = "Ship";
const ANSWER = CHAR_FRAMES + (HEADLINE.length - 1) * STAGGER; // 24
const SECONDS = (ANSWER / 30).toFixed(1); // "0.8"

// Caught mid-flight: at its 8th frame every character is between 44% and 62%
// risen, still staggered, still translucent — an in-between nobody can look
// at comfortably, which is the hook.
const FREEZE_AT = 8;

const HOOK_END = 45;
const REAL_AT = 45;
const SLOW_AT = 90;
const REVEAL_AT = 255;
const STING_AT = 330;
const CLEAR_AT = 390;
const LOCKUP_AT = 398;

// 24 frames stretched across 150 of them.
const SLOW_SPEED = 0.16;

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);

const HEAD_TOP = 760;
const HEAD_H = 300;

// The specimen. Identical everywhere it appears — only `speed` moves, and
// `distance` is a look, not a duration: it cannot change the answer.
const Specimen: React.FC<{ speed?: number; top?: number }> = ({
  speed = 1,
  top = HEAD_TOP,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top,
      height: HEAD_H,
    }}
  >
    <PerCharacterRise
      text={HEADLINE}
      fontSize={210}
      fontWeight={700}
      color={WHITE}
      distance={92}
      speed={speed}
    />
  </div>
);

const Line: React.FC<{
  top: number;
  height: number;
  children: React.ReactNode;
}> = ({ top, height, children }) => (
  <div
    style={{
      position: "absolute",
      left: 60,
      right: 60,
      top,
      height,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {children}
  </div>
);

const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

const OutroLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 18], [0, 1], {
    ...clampOpts,
    easing: EASE_OUT,
  });
  const x = interpolate(p, [0, 1], [28, 0]);
  const blur = interpolate(p, [0, 1], [10, 0]);
  const fontSize = 100;
  return (
    <div
      style={{
        position: "absolute",
        left: 190,
        right: 190,
        top: 860,
        height: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: p,
        transform: `translateX(${x}px)`,
        filter: `blur(${blur}px)`,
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
            fontWeight: 400,
            fontSize,
            letterSpacing: "-0.03em",
            color: WHITE,
          }}
        >
          emocn
        </span>
      </div>
    </div>
  );
};

export const Eng05HowManyFramesDemo: React.FC = () => {
  const frame = useCurrentFrame();
  // Everything clears before the sign-off: the closing card is the lockup and
  // nothing else.
  const clear = interpolate(
    frame,
    [CLEAR_AT, CLEAR_AT + 10],
    [1, 0],
    clampOpts,
  );

  return (
    <AbsoluteFill
      style={
        {
          backgroundColor: STAGE,
          "--font-geist-sans": SANS_FAMILY,
        } as React.CSSProperties
      }
    >
      {/* The hook: the specimen stopped dead at its 8th frame. Freeze is
          mounted conditionally rather than inside a bounded Sequence, where
          it silently ignores its own `frame` prop (the TUT-04 trap). */}
      {frame < HOOK_END ? (
        <Freeze frame={FREEZE_AT}>
          <Specimen />
        </Freeze>
      ) : null}

      <Sequence
        from={REAL_AT}
        durationInFrames={SLOW_AT - REAL_AT}
        layout="none"
      >
        <Specimen />
      </Sequence>

      <Sequence
        from={SLOW_AT}
        durationInFrames={REVEAL_AT - SLOW_AT}
        layout="none"
      >
        <Specimen speed={SLOW_SPEED} />
      </Sequence>

      <Sequence from={STING_AT} durationInFrames={CLEAR_AT - STING_AT}>
        <div style={{ opacity: clear }}>
          <Specimen top={1180} />
        </div>
      </Sequence>

      {/* The question, and then the nudge that keeps it alive through the
          slow-mo. No frame counter anywhere: it would answer the question. */}
      <Sequence durationInFrames={HOOK_END} layout="none">
        <Line top={300} height={120}>
          <span
            style={{
              fontFamily: SANS_STACK,
              fontSize: 62,
              fontWeight: 700,
              color: WHITE,
              letterSpacing: "-0.02em",
            }}
          >
            How many frames is this?
          </span>
        </Line>
      </Sequence>

      <Sequence
        from={SLOW_AT + 12}
        durationInFrames={REVEAL_AT - SLOW_AT - 12}
        layout="none"
      >
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 60,
            top: 1380,
            height: 100,
          }}
        >
          <MicroScaleFade
            text="guess in the comments"
            fontSize={44}
            fontWeight={500}
            color={DIM}
            speed={1.3}
          />
        </div>
      </Sequence>

      {/* The count. rolling-number reads its duration from the Sequence and
          spends the first 80% of it counting, so this window IS its timing —
          `value-swap`, the brief's pick for the lock, does not exist in the
          registry, and the landing needs no swap: the unit simply arrives
          under the number once it has stopped. */}
      <Sequence
        from={REVEAL_AT}
        durationInFrames={CLEAR_AT - REVEAL_AT}
        layout="none"
      >
        <div style={{ opacity: clear }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 830,
              height: 260,
            }}
          >
            {/* It counts across 80% of its Sequence, and this Sequence has to
                stay mounted through the sting — so `speed` is what sets the
                count's length: 135 × 0.8 ÷ 2.45 ≈ 44 frames, landing at f299
                and holding. Left at speed 1 it counts for 108 frames and is
                still rolling when the replay starts under it. */}
            <RollingNumber
              from={0}
              to={ANSWER}
              fontSize={250}
              color={WHITE}
              speed={2.45}
            />
          </div>
          <Sequence from={50} layout="none">
            <Line top={1090} height={90}>
              <span
                style={{
                  fontFamily: SANS_STACK,
                  fontSize: 58,
                  fontWeight: 700,
                  color: ACCENT,
                  letterSpacing: "-0.02em",
                }}
              >
                frames
              </span>
            </Line>
          </Sequence>
        </div>
      </Sequence>

      <Sequence
        from={STING_AT}
        durationInFrames={CLEAR_AT - STING_AT}
        layout="none"
      >
        <div style={{ opacity: clear }}>
          <Line top={1470} height={90}>
            <span
              style={{
                fontFamily: SANS_STACK,
                fontSize: 48,
                fontWeight: 500,
                color: DIM,
                letterSpacing: "-0.01em",
              }}
            >
              {`${SECONDS} seconds`}
            </span>
          </Line>
        </div>
      </Sequence>

      <Sequence from={LOCKUP_AT} layout="none">
        <OutroLockup />
      </Sequence>
    </AbsoluteFill>
  );
};
