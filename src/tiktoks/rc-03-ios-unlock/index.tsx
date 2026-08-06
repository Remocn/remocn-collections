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
import { ShaderMeshGradient } from "@/components/remocn/shader-mesh-gradient";
import { StarIcon } from "@/components/remocn/icon-star";
import { BellIcon } from "@/components/remocn/icon-bell";
import { HeartIcon } from "@/components/remocn/icon-heart";
import { CheckCircleIcon } from "@/components/remocn/icon-check-circle";
import { SendIcon } from "@/components/remocn/icon-send";
import { TimerIcon } from "@/components/remocn/icon-timer";

// RC-03 — iOS Unlock (REM-48). "Recreations", episode 3.
// The phone-unlock home screen, style-of: warm wallpaper, "9:41", and a
// 4×6 grid of neutral rounded tiles arriving in a diagonal wave with a
// barely-there overshoot — the cascade order IS the recognizable part.
// Line icons draw themselves in after each tile settles, the grid recedes
// as one object under the caption, and the lockup settles on the same
// wallpaper. The wallpaper clock runs a full cosine cycle (RC-02's trick)
// so the ground is identical at both ends of the wrap.
//
// f0–45 wallpaper + clock · f45–120 tile wave · draws follow each tile ·
// f168 grid recedes, caption · f248 lockup, holds to the wrap.
export const RC03_IOS_UNLOCK_DURATION = 300;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400"],
});

const DUR = RC03_IOS_UNLOCK_DURATION;
const PEAK_MS = 2000;
// Soft warm OS wallpaper — pastel peach/rose/periwinkle.
const WALL = ["#fbcfe8", "#fed7aa", "#c7d2fe", "#fecaca"];

const COLS = 4;
const ROWS = 6;
const TILE = 180;
const GAP = 28;
const GRID_W = COLS * TILE + (COLS - 1) * GAP;
const GRID_LEFT = (1080 - GRID_W) / 2;
const GRID_TOP = 330;
const WAVE_START = 45;
const WAVE_STEP = 5; // per diagonal — the left-to-right/top-to-bottom wave
const DRAW_AFTER = 30; // icon draw fires once its tile has settled

const ICONS = [
  StarIcon,
  BellIcon,
  HeartIcon,
  CheckCircleIcon,
  SendIcon,
  TimerIcon,
];

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const SANS = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;

// The wallpaper: full cosine clock — position and velocity continuous at
// the wrap, so frame 299 and frame 0 share the same ground.
const Wallpaper: React.FC = () => {
  const frame = useCurrentFrame();
  const tMs = (PEAK_MS * (1 - Math.cos((2 * Math.PI * frame) / DUR))) / 2;
  const speed = frame <= 0 ? 0 : (tMs * 30) / (frame * 1000);
  return (
    <ShaderMeshGradient
      speed={speed}
      colors={WALL}
      distortion={0.7}
      swirl={0.15}
      scale={1.25}
    />
  );
};

// One home-screen tile: hand-rolled spring (scale 0.6 → 1, a hint of
// overshoot) with an element-level fade — the spring-scale-in registry
// component is per-word text, so the tile carries its gesture instead.
const Tile: React.FC<{ row: number; col: number }> = ({ row, col }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const delay = WAVE_START + (row + col) * WAVE_STEP;
  const pop = spring({
    frame: frame - delay,
    fps,
    config: { damping: 12, stiffness: 170, mass: 0.8 },
  });
  const scale = 0.6 + 0.4 * pop;
  const opacity = interpolate(frame - delay, [0, 6], [0, 1], clampOpts);
  const Icon = ICONS[(row * COLS + col) % ICONS.length];
  if (frame < delay) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: GRID_LEFT + col * (TILE + GAP),
        top: GRID_TOP + row * (TILE + GAP),
        width: TILE,
        height: TILE,
        borderRadius: 42,
        background: "rgba(255, 255, 255, 0.92)",
        boxShadow: "0 8px 24px rgba(80, 50, 40, 0.10)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity,
        transform: `scale(${scale})`,
      }}
    >
      <Sequence from={delay + DRAW_AFTER} layout="none">
        <div style={{ color: "#52525b" }}>
          {/* draw, then the icon's own action plays — the grid comes alive */}
          <Icon animation="both" size={84} strokeWidth={2} />
        </div>
      </Sequence>
    </div>
  );
};

// The grid as one object: settles, then recedes on the scale-down-fade
// curve while the wallpaper stays.
const Grid: React.FC = () => {
  const frame = useCurrentFrame();
  const exitP = interpolate(frame, [168, 186], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.64, 0, 0.78, 0),
  });
  if (exitP >= 1) return null;
  const exiting = frame >= 168;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        ...(exiting
          ? {
              opacity: 1 - exitP,
              transform: `translateY(${exitP * -10}px) scale(${1 - exitP * 0.06})`,
            }
          : null),
      }}
    >
      {Array.from({ length: ROWS }, (_, row) =>
        Array.from({ length: COLS }, (_, col) => (
          <Tile key={`${row}-${col}`} row={row} col={col} />
        )),
      )}
    </div>
  );
};

// The caption lands as the grid recedes: the punch is one gesture against
// 24 animated tiles.
const Caption: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [190, 202], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.2, 0.8, 0.2, 1),
  });
  const exit = interpolate(frame, [228, 240], [1, 0], {
    ...clampOpts,
    easing: Easing.bezier(0.64, 0, 0.78, 0),
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: "48%",
        textAlign: "center",
        fontSize: 76,
        fontWeight: 600,
        color: "#ffffff",
        fontFamily: SANS,
        filter: "drop-shadow(0 2px 16px rgba(120, 60, 40, 0.4))",
        opacity: enter * exit,
        transform: `translateY(${(1 - enter) * -40}px)`,
      }}
    >
      24 tiles. one stagger
    </div>
  );
};

// The reveal — the bare lockup on the still-drifting wallpaper.
const Lockup: React.FC = () => {
  // Mounted in a Sequence from f248 — the clock here is already local.
  const frame = useCurrentFrame();
  const local = frame;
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
  const settled = local >= 13;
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
        filter: "drop-shadow(0 2px 18px rgba(120, 60, 40, 0.45))",
        ...(settled
          ? null
          : { opacity, transform: `translateY(${y}px) scale(${scale})` }),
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
              fill="#ffffff"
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
            color: "#ffffff",
          }}
        >
          emocn
        </span>
      </div>
    </div>
  );
};

export const Rc03IosUnlockDemo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#fbcfe8" }}>
    <Wallpaper />
    <Grid />
    <Caption />
    <Sequence from={248}>
      <Lockup />
    </Sequence>
  </AbsoluteFill>
);
