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
import { GlassCodeBlock } from "@/components/remocn/glass-code-block";
import { FlameIcon } from "@/components/remocn/icon-flame";
import { HeartIcon } from "@/components/remocn/icon-heart";
import { RocketIcon } from "@/components/remocn/icon-rocket";
import { ZapIcon } from "@/components/remocn/icon-zap";
import { Typewriter } from "@/components/remocn/typewriter";

// AE-10 — Icons Alive (REM-70). "This is not After Effects", episode 10.
//
// Four icons, one 52-frame beat each, cuts landing on a metronome. The catch
// is that the icons do NOT share a tempo: rocket runs 18+2+30 = 50 frames,
// heart 42, flame 56 (and loops), zap 26. Dropping them into identical slots
// unchanged would leave 2 frames of stillness after one and 26 after another,
// which reads as ragged, not rhythmic.
//
// So each icon is fitted to the beat by the means that suits it, and never by
// flattening what it is: the rocket already fills the slot; the heart is
// nudged 0.91x so its single beat lands with the cut; the flame loops by
// default and simply keeps flickering; and the zap — which would have to run
// at 0.57x to fill 52 frames, turning a strike into a swoon — instead strikes
// TWICE at full speed. Fitting a zap by slowing it down would have cost the
// one thing the film is about.
//
// f0 opens mid-stroke (negative Sequence) and f299 lands on that same
// half-drawn rocket behind the lockup, so the wrap is a fifth cut.
export const AE10_ICONS_ALIVE_DURATION = 300;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "700"],
});

const SANS_STACK = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;

const BLACK = "#000000";
const WHITE = "#ffffff";

const SLOT = 52;
const ICON_SIZE = 700;
const ICON_TOP = 520;
// Frame 0 catches the rocket half-way through its 18-frame draw.
const OPEN_AT = 9;

const HOOK_TEXT = "Lucide icons, but they move";
const INSTALL_CMD = "npx shadcn add @remocn/icon-rocket";

// The real import path and the real export name — the series' whole promise
// is that this is the code, so `IconRocket` from a `remocn-icons` folder
// (neither of which exists) would have been a nice-looking lie.
const CODE = `export const Scene = () => (
  <AbsoluteFill>
    <RocketIcon
      size={${ICON_SIZE}}
      strokeWidth={2}
      color="#ffffff"
    />
  </AbsoluteFill>
);`;

const REVEAL_AT = SLOT * 4; // 208
const PANEL_OUT = 268;
const LOCKUP_AT = 282;
const TAIL_ROCKET_AT = 290; // lands local frame 9 on the last frame

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: ICON_TOP,
      height: ICON_SIZE,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: WHITE,
    }}
  >
    {children}
  </div>
);

export const Ae10IconsAliveDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const panelIn = spring({
    frame: frame - REVEAL_AT,
    fps,
    config: { damping: 30, stiffness: 320 },
  });
  // spring-scale-in and scale-down-fade are both text components (`text`
  // prop), so the panel's arrival and exit are hand-rolled on the same
  // curves they would have used.
  const panelOut = interpolate(frame, [PANEL_OUT, PANEL_OUT + 12], [1, 0], {
    ...clampOpts,
    easing: Easing.in(Easing.cubic),
  });
  const panelScale =
    interpolate(panelIn, [0, 1], [0.86, 1]) *
    interpolate(panelOut, [0, 1], [0.9, 1]);

  return (
    <AbsoluteFill
      style={
        {
          backgroundColor: BLACK,
          "--font-geist-sans": SANS_FAMILY,
        } as React.CSSProperties
      }
    >
      {/* Beat 1 — the rocket, already drawing when the film starts. */}
      <Sequence from={-OPEN_AT} durationInFrames={SLOT + OPEN_AT} layout="none">
        <Stage>
          <RocketIcon size={ICON_SIZE} strokeWidth={2} color={WHITE} />
        </Stage>
      </Sequence>

      {/* Beat 2 — the heart, nudged just enough that its beat lands on the
          cut rather than a third of the way past it. */}
      <Sequence from={SLOT} durationInFrames={SLOT} layout="none">
        <Stage>
          <HeartIcon
            size={ICON_SIZE}
            strokeWidth={2}
            color={WHITE}
            speed={0.91}
          />
        </Stage>
      </Sequence>

      {/* Beat 3 — the flame loops by default; a flame that settles is a
          flame that went out. */}
      <Sequence from={SLOT * 2} durationInFrames={SLOT} layout="none">
        <Stage>
          <FlameIcon size={ICON_SIZE} strokeWidth={2} color={WHITE} />
        </Stage>
      </Sequence>

      {/* Beat 4 — two strikes at full speed instead of one slow one. */}
      <Sequence from={SLOT * 3} durationInFrames={SLOT} layout="none">
        <Stage>
          <ZapIcon size={ICON_SIZE} strokeWidth={2} color={WHITE} loop />
        </Stage>
      </Sequence>

      <Sequence durationInFrames={SLOT} layout="none">
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 60,
            top: 1330,
            height: 110,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: interpolate(frame, [4, 18], [0, 1], {
              ...clampOpts,
              easing: EASE_OUT,
            }),
          }}
        >
          <span
            style={{
              fontFamily: SANS_STACK,
              fontSize: 56,
              fontWeight: 700,
              color: WHITE,
              letterSpacing: "-0.02em",
            }}
          >
            {HOOK_TEXT}
          </span>
        </div>
      </Sequence>

      {/* The reveal. */}
      {frame >= REVEAL_AT && panelOut > 0 ? (
        <AbsoluteFill
          style={{
            transform: `scale(${panelScale})`,
            opacity: panelOut,
          }}
        >
          <GlassCodeBlock
            code={CODE}
            title="scene.tsx"
            width={880}
            height={620}
            fontSize={40}
            aura={false}
            glassColor="rgba(12, 12, 14, 0.62)"
          />
        </AbsoluteFill>
      ) : null}

      <Sequence
        from={REVEAL_AT + 26}
        durationInFrames={PANEL_OUT + 12 - REVEAL_AT - 26}
        layout="none"
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1330,
            height: 140,
            opacity: panelOut,
          }}
        >
          <Typewriter
            text={INSTALL_CMD}
            charsPerSecond={58}
            cursor={false}
            fontSize={30}
            color="#d4d4d8"
            fontWeight={500}
            className="font-mono!"
          />
        </div>
      </Sequence>

      {/* The loop tail: the same stroke starts travelling again, and the
          sign-off rides it. */}
      <Sequence from={TAIL_ROCKET_AT} layout="none">
        <Stage>
          <RocketIcon
            size={ICON_SIZE}
            strokeWidth={2}
            color={WHITE}
            animation="draw"
          />
        </Stage>
      </Sequence>

      <Sequence from={LOCKUP_AT} layout="none">
        <OutroLockup />
      </Sequence>
    </AbsoluteFill>
  );
};

const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

function OutroLockup() {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 18], [0, 1], {
    ...clampOpts,
    easing: EASE_OUT,
  });
  const x = interpolate(p, [0, 1], [28, 0]);
  const blur = interpolate(p, [0, 1], [10, 0]);
  const fontSize = 96;
  return (
    <div
      style={{
        position: "absolute",
        left: 190,
        right: 190,
        top: 1300,
        height: 180,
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
}
