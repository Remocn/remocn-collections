import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { GlassCodeBlock } from "@/components/remocn/glass-code-block";
import {
  SpringSettleEnter,
  SpringSettleItem,
} from "@/components/remocn/spring-settle";

// AE-03 — Matrix Headline (REM-46). "This is not After Effects", episode 3.
// Frame one is the headline mid-decode — unreadable churn you stay to
// resolve. A steady left-to-right front locks "zero plugins, just React",
// two 3-frame RGB bursts hit the settled line, hard cut to the glass code
// reveal, the install line decodes in, and the panel dies back into the
// hook's churn before the lockup settles in on the house spring.
//
// The line is hand-rolled as ONE component (MatrixLine): matrix-decode's
// steady-front algorithm + rgb-glitch-text's channel-split, sharing one
// set of mono metrics. The registry components pin a white background and
// a sans font respectively — swapping between them mid-line would flash
// the frame and shift every glyph. Hand-rolling also decouples the lock
// front from the churn clock, so the loop-out can rewind the front while
// the unresolved glyphs keep ticking.
//
// f0–88 churn→resolve · f105/f120 bursts · f135 hard cut, reveal ·
// f195 install decodes · f225–246 front rewinds to the f0 state ·
// f252+ lockup spring-settles, holds to the wrap.
export const AE03_MATRIX_HEADLINE_DURATION = 300;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400"],
});

const BG = "#050505";
const GREEN = "#22c55e";
const MONO =
  "var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace";

const HEADLINE = "zero plugins, just React";
const INSTALL_CMD = "npx shadcn add @remocn/matrix-decode";

const CODE = `export const Scene = () => (
  <AbsoluteFill>
    <MatrixDecode
      text="zero plugins, just React"
      durationInFrames={45}
    />
  </AbsoluteFill>
);`;

// The decode clock: char i locks once clock ≥ (i/N)·REVEAL. HEAD gives
// frame 0 its ~18% pre-resolved front (the hook is mid-decode already).
const REVEAL = 108;
const HEAD = 20;
// Restrained glyph set — latin symbols, not katakana cosplay.
const CHARSET = "!@#$%^&*()_+-=<>?/\\|";

// One line, every phase. `clock` drives the lock front; the churn of
// unresolved chars ticks on the REAL frame, so a rewound front still
// boils. Bursts render the rgb-glitch channel-split (screen-blended
// copies, offsets from remotion's random) without changing metrics.
const MatrixLine: React.FC<{
  text: string;
  clock: number;
  fontSize: number;
  bursts?: Array<{ at: number; dur: number }>;
}> = ({ text, clock, fontSize, bursts = [] }) => {
  const frame = useCurrentFrame();
  let output = "";
  for (let i = 0; i < text.length; i++) {
    const revealAt = (i / Math.max(text.length, 1)) * REVEAL;
    if (text[i] === " ") {
      output += " ";
    } else if (clock >= revealAt) {
      output += text[i];
    } else {
      const r = random(`${i}-${Math.floor(frame / 2)}`);
      output += CHARSET[Math.floor(r * CHARSET.length)];
    }
  }

  const burst = bursts.find((b) => frame >= b.at && frame < b.at + b.dur);
  const intensity = 6;
  const off = (axis: string, scale: number) =>
    burst ? (random(`glitch-${axis}-${frame}`) * 2 - 1) * scale : 0;

  const base: React.CSSProperties = {
    fontSize,
    fontWeight: 600,
    letterSpacing: "0.05em",
    whiteSpace: "pre",
    fontFamily: MONO,
  };
  const copy: React.CSSProperties = {
    ...base,
    position: "absolute",
    top: 0,
    left: 0,
    mixBlendMode: "screen",
    opacity: burst ? 1 : 0,
  };

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <span style={{ ...base, position: "relative", color: GREEN }}>
        {output}
      </span>
      <span
        style={{
          ...copy,
          color: "#ff0040",
          transform: `translate(${off("r-x", intensity)}px, ${off("r-y", intensity * 0.4)}px)`,
        }}
      >
        {output}
      </span>
      <span
        style={{
          ...copy,
          color: "#00ff80",
          transform: `translate(${off("g-x", intensity)}px, ${off("g-y", intensity * 0.4)}px)`,
        }}
      >
        {output}
      </span>
      <span
        style={{
          ...copy,
          color: "#0080ff",
          transform: `translate(${off("b-x", intensity)}px, ${off("b-y", intensity * 0.4)}px)`,
        }}
      >
        {output}
      </span>
    </div>
  );
};

const LineStage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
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
    {children}
  </div>
);

// Scene A — churn, resolve, hold, two bursts. The front locks over the
// first 88 frames (clock = frame + HEAD); bursts land on the beat.
const HeadlineScene: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <LineStage>
        <MatrixLine
          text={HEADLINE}
          clock={frame + HEAD}
          fontSize={62}
          bursts={[
            { at: 105, dur: 3 },
            { at: 120, dur: 3 },
          ]}
        />
      </LineStage>
    </AbsoluteFill>
  );
};

// Scene B — the reveal on black; the panel springs in, the install line
// decodes in under it with the same steady front.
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
        width={920}
        height={640}
        fontSize={36}
        aura={false}
        glassColor="rgba(10, 10, 12, 0.72)"
      />
    </AbsoluteFill>
  );
};

const InstallLine: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1310,
        height: 140,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <MatrixLine
        text={INSTALL_CMD}
        clock={(frame / 24) * REVEAL}
        fontSize={30}
      />
    </div>
  );
};

const RevealScene: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <Sequence from={2}>
      <GlassPanel />
    </Sequence>
    <Sequence from={60}>
      <InstallLine />
    </Sequence>
  </AbsoluteFill>
);

// Scene C — the churn returns: the lock front rewinds from mostly-locked
// back to the exact f0 state (clock 62 → HEAD) while the glyphs keep
// boiling on the live frame, then the line hands the frame to the lockup.
const LoopOutScene: React.FC = () => {
  const frame = useCurrentFrame();
  const clock = interpolate(frame, [0, 21], [62, HEAD], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const lineOpacity = interpolate(frame, [25, 37], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.64, 0, 0.78, 0),
  });
  return (
    <AbsoluteFill style={{ background: BG }}>
      {lineOpacity > 0 && (
        <LineStage>
          <div style={{ opacity: lineOpacity }}>
            <MatrixLine text={HEADLINE} clock={clock} fontSize={62} />
          </div>
        </LineStage>
      )}
      <Sequence from={31}>
        <LockupOutro />
      </Sequence>
    </AbsoluteFill>
  );
};

// The series sign-off on the house spring.
const LockupOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const markSize = 108;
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
      }}
    >
      <SpringSettleEnter local={frame}>
        <SpringSettleItem index={0}>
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
                fontFamily: `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`,
                fontWeight: 400,
                fontSize: markSize,
                letterSpacing: "-0.03em",
                color: "#fafafa",
              }}
            >
              emocn
            </span>
          </div>
        </SpringSettleItem>
      </SpringSettleEnter>
    </div>
  );
};

export const Ae03MatrixHeadlineDemo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: BG }}>
    <Sequence durationInFrames={135}>
      <HeadlineScene />
    </Sequence>
    {/* hard cut — the film's single punch */}
    <Sequence from={135} durationInFrames={90}>
      <RevealScene />
    </Sequence>
    <Sequence from={225} durationInFrames={75}>
      <LoopOutScene />
    </Sequence>
  </AbsoluteFill>
);
