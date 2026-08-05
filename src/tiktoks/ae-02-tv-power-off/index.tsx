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
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { TvPowerOff } from "@/components/remocn/tv-power-off";
import {
  SpringSettleEnter,
  SpringSettleItem,
} from "@/components/remocn/spring-settle";
import { GlassCodeBlock } from "@/components/remocn/glass-code-block";
import { Typewriter } from "@/components/remocn/typewriter";

// AE-02 — TV Power Off (REM-43). "This is not After Effects", episode 2.
// The screen IS the sentence: the hook line cascades in as a full-frame
// type poster, holds — and tv-power-off executes it: a horizontal line, a
// phosphor dot, black. Glass code reveal, typed install line, the panel
// dies by the same verb — and out of that black the Remocn lockup settles
// in on the house spring (spring-settle enter) and holds to the wrap,
// where it swaps into the returning hook line.
//
// Scene A f0–135: type poster enters, holds, collapse f75–120, black beat.
// Scene B f135–263: reveal, install types, panel tv-offs f251–263.
// Scene C f263–333: lockup spring-settles in over black, holds to the end.
export const AE02_TV_POWER_OFF_DURATION = 333;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400"],
});

const SCENE_A = 135;
const SCENE_B = 128;
const SCENE_C = 70;

const OFF_DELAY = 75; // death starts (scene-A local)
const OFF_DUR = 45; //   the collapse itself
const PANEL_OFF_DELAY = 116; // scene-B local: panel dies after install settles
const PANEL_OFF_DUR = 12;

const INSTALL_CMD = "npx shadcn add @remocn/tv-power-off";
const HOOK_TEXT = "your app deserves a cinematic death";

const CODE = `export const Scene = () => (
  <TvPowerOff
    delay={75}
    durationInFrames={45}
  >
    <YourScene />
  </TvPowerOff>
);`;

// The stage: near-black with a hint of warmth so the CRT line has a ground
// to die against. Constant across the loop seam.
const BG = "#0b0b0e";
const INK = "#fafafa";

// Scene A — the sentence is the screen. Six words drop one-per-row into a
// full-frame type poster (the short-slide-down gesture, hand-rolled), hold,
// then the whole picture collapses.
//
// Hand-rolled for a reason: inside the TvPowerOff capture, elements that
// keep no-op animated styles after settling (short-slide-down leaves
// translate3d + blur(0px) on every word — forced compositor layers) poison
// the captured texture and drop content painted before them. So each word
// animates with 2D transforms only, and once settled renders with NO
// transform/filter/opacity at all — clean styles capture reliably (the
// glass panel in scene B proves it).
const STATEMENT_FONT = 112;
const ROW_GAP = 12;
const WORDS = HOOK_TEXT.split(" ");
const WORD_START = (i: number) => 4 + i * 9;
const WORD_DUR = 11;

const StatementWord: React.FC<{ word: string; index: number }> = ({
  word,
  index,
}) => {
  const frame = useCurrentFrame();
  const rowH = STATEMENT_FONT + ROW_GAP;
  const blockH = WORDS.length * rowH - ROW_GAP;
  const top = (1920 - blockH) / 2 + index * rowH;
  const base: React.CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    top,
    height: STATEMENT_FONT,
    textAlign: "center",
    fontSize: STATEMENT_FONT,
    lineHeight: 1,
    fontWeight: 600,
    letterSpacing: "-0.03em",
    color: INK,
    fontFamily: `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`,
  };
  const start = WORD_START(index);
  const end = start + WORD_DUR;
  if (frame >= end) {
    return <div style={base}>{word}</div>;
  }
  const p = interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.2, 0.8, 0.2, 1),
  });
  return (
    <div
      style={{
        ...base,
        opacity: p,
        transform: `translateY(${(1 - p) * -40}px)`,
      }}
    >
      {word}
    </div>
  );
};

const StatementScene: React.FC = () => (
  <TvPowerOff delay={OFF_DELAY} durationInFrames={OFF_DUR}>
    <AbsoluteFill style={{ background: BG }}>
      {WORDS.map((word, i) => (
        <StatementWord key={i} word={word} index={i} />
      ))}
    </AbsoluteFill>
  </TvPowerOff>
);

// Scene B — reveal on black; the panel dies by the film's own verb.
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
        fontSize={40}
        aura={false}
        glassColor="rgba(10, 10, 12, 0.72)"
      />
    </AbsoluteFill>
  );
};

const RevealScene: React.FC = () => (
  <TvPowerOff delay={PANEL_OFF_DELAY} durationInFrames={PANEL_OFF_DUR}>
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence from={2}>
        <GlassPanel />
      </Sequence>
      <Sequence from={75}>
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
            charsPerSecond={33}
            cursor={false}
            fontSize={30}
            color="#d4d4d8"
            fontWeight={500}
            className="font-mono!"
          />
        </div>
      </Sequence>
    </AbsoluteFill>
  </TvPowerOff>
);

// The series sign-off — the bare lockup, positioned by its scene.
// (Standing rule: every episode ends on the lockup.)
const RemocnLockup: React.FC = () => {
  const fontSize = 108;
  return (
    <div style={{ display: "flex", alignItems: "flex-end" }}>
      <div style={{ marginBottom: Math.round(fontSize * 0.115) }}>
        <svg
          viewBox="0 0 131.75 144.15"
          width={fontSize * (131.75 / 144.15)}
          height={fontSize}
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
          fontSize,
          letterSpacing: "-0.03em",
          color: INK,
        }}
      >
        emocn
      </span>
    </div>
  );
};

// Scene C — out of the dead screen's black, the lockup settles in on the
// house spring (the transition-lab-tuned enter: ×1.24 → 1, d30/k320) and
// holds to the wrap, where it swaps into the returning hook line. One
// SpringSettleItem for the whole lockup — mark and wordmark must scale as
// one object.
const LogoScene: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG }}>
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
        }}
      >
        <SpringSettleEnter local={frame - 3}>
          <SpringSettleItem index={0}>
            <RemocnLockup />
          </SpringSettleItem>
        </SpringSettleEnter>
      </div>
    </AbsoluteFill>
  );
};

export const Ae02TvPowerOffDemo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Sequence durationInFrames={SCENE_A}>
      <StatementScene />
    </Sequence>
    <Sequence from={SCENE_A} durationInFrames={SCENE_B}>
      <RevealScene />
    </Sequence>
    <Sequence from={SCENE_A + SCENE_B} durationInFrames={SCENE_C}>
      <LogoScene />
    </Sequence>
  </AbsoluteFill>
);
