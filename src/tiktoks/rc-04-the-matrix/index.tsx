import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  random,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";

// RC-04 — The Matrix (REM-51). "Recreations", episode 4.
// The green code rain, style-of: dense mono glyph columns with bright
// leading edges, falling forever. A center line locks into "wake up",
// re-scrambles, a second line resolves, then the whole field dims as one
// big line decodes into the gag — it's just useCurrentFrame() — before
// releasing back into rain under the lockup.
//
// The rain is hand-rolled (the registry matrix-decode is a single line on
// a white stage — AE-03's find): per-column drop heads with fading
// trails, glyphs re-rolling every few frames. Column speeds are exact
// multiples of ROWS_CYCLE/DURATION, so every drop is in the same place at
// f330 as at f0 — rain has no natural start, the loop is invisible.
//
// f0–75 pure rain · f75 "wake up" locks · f150 line 2 · f210 the field
// dims under the big decode · f270 release + lockup to the wrap.
export const RC04_THE_MATRIX_DURATION = 330;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400"],
});

const DUR = RC04_THE_MATRIX_DURATION;
const GREEN = "#00ff41";
const GREEN_DIM = "#0a3d1a";
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SANS = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;
const CHARSET = "!@#$%^&*()_+-=<>?/\\|01アイウエオカキクケコ";

// Grid: 32 tight columns, glyphs small — density IS the recognizability.
const COLS = 32;
const COL_W = 1080 / COLS;
const ROWS = 50;
const ROW_H = 1920 / ROWS;
const TRAIL = 16;
const CYCLE = ROWS + TRAIL; // a drop's full travel, head off-screen to reset
const FONT = 26;

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// Per-column fall speed in rows/frame — always k·CYCLE/DUR (k = 1..3), so
// every column completes whole cycles across the film and the wrap seam
// is position-exact.
const colSpeed = (col: number) =>
  ((1 + Math.floor(random(`v-${col}`) * 3)) * CYCLE) / DUR;
const colPhase = (col: number) => random(`p-${col}`) * CYCLE;

// The rain. Only glyphs inside a drop's trail render (~500 spans/frame).
// `dim` fades the field for the beat-4 punch without stopping the fall.
const Rain: React.FC<{ dim: number }> = ({ dim }) => {
  const frame = useCurrentFrame();
  const columns = [];
  for (let col = 0; col < COLS; col++) {
    const head = (frame * colSpeed(col) + colPhase(col)) % CYCLE;
    const spans = [];
    for (let row = 0; row < ROWS; row++) {
      const dist = head - row;
      const wrapped = dist < 0 ? dist + CYCLE : dist;
      if (wrapped >= TRAIL) continue;
      const glyph =
        CHARSET[
          Math.floor(
            random(`g-${col}-${row}-${Math.floor(frame / 4)}`) *
              CHARSET.length,
          )
        ];
      const heat = 1 - wrapped / TRAIL;
      spans.push(
        <span
          key={row}
          style={{
            position: "absolute",
            top: row * ROW_H,
            // the leading edge burns brighter than the trail behind it
            color: wrapped < 1 ? "#d8ffe0" : GREEN,
            opacity: (0.25 + 0.75 * heat) * (1 - dim * 0.85),
          }}
        >
          {glyph}
        </span>,
      );
    }
    columns.push(
      <div
        key={col}
        style={{
          position: "absolute",
          left: col * COL_W + (COL_W - FONT * 0.62) / 2,
          top: 0,
          bottom: 0,
          fontFamily: MONO,
          fontSize: FONT,
          fontWeight: 600,
          lineHeight: 1,
          textShadow: `0 0 10px rgba(0, 255, 65, ${0.45 * (1 - dim)})`,
        }}
      >
        {spans}
      </div>,
    );
  }
  return <AbsoluteFill>{columns}</AbsoluteFill>;
};

// A line that locks out of the churn and releases back into it — the
// AE-03 MatrixLine grammar: the lock front rides `clock`, the unresolved
// glyphs keep boiling on the real frame.
const REVEAL = 60;
const FieldLine: React.FC<{
  text: string;
  clock: number;
  fontSize?: number;
}> = ({ text, clock, fontSize = 44 }) => {
  const frame = useCurrentFrame();
  let output = "";
  for (let i = 0; i < text.length; i++) {
    const revealAt = (i / Math.max(text.length, 1)) * REVEAL;
    if (text[i] === " ") output += " ";
    else if (clock >= revealAt) output += text[i];
    else
      output +=
        CHARSET[
          Math.floor(random(`l-${i}-${Math.floor(frame / 3)}`) * 20)
        ];
  }
  return (
    <div
      style={{
        position: "relative",
        display: "inline-block",
        padding: "10px 26px",
        background: "rgba(0, 8, 2, 0.82)",
        fontFamily: MONO,
        fontSize,
        fontWeight: 600,
        letterSpacing: "0.08em",
        whiteSpace: "pre",
        color: GREEN,
        textShadow: "0 0 14px rgba(0, 255, 65, 0.6)",
      }}
    >
      {output}
    </div>
  );
};

// Lock in over 20f, hold, release back to churn over 12f.
const lineClock = (
  frame: number,
  lockAt: number,
  releaseAt: number,
): number => {
  const lock = interpolate(frame, [lockAt, lockAt + 20], [0, REVEAL], clampOpts);
  const release = interpolate(
    frame,
    [releaseAt, releaseAt + 12],
    [0, REVEAL],
    clampOpts,
  );
  return lock - release;
};

const LineBand: React.FC<{
  text: string;
  top: string;
  lockAt: number;
  releaseAt: number;
  fontSize?: number;
}> = ({ text, top, lockAt, releaseAt, fontSize }) => {
  const frame = useCurrentFrame();
  const visible = interpolate(
    frame,
    [lockAt - 6, lockAt, releaseAt + 14, releaseAt + 22],
    [0, 1, 1, 0],
    clampOpts,
  );
  if (visible <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top,
        textAlign: "center",
        opacity: visible,
      }}
    >
      <FieldLine
        text={text}
        clock={lineClock(frame, lockAt, releaseAt)}
        fontSize={fontSize}
      />
    </div>
  );
};

// The sign-off over the still-falling rain.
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
        ...(settled ? null : { opacity, transform: `translateY(${y}px)` }),
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          padding: "36px 48px",
          borderRadius: 28,
          background: "rgba(0, 8, 2, 0.78)",
          boxShadow: "0 0 60px rgba(0, 255, 65, 0.12)",
        }}
      >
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

export const Rc04TheMatrixDemo: React.FC = () => {
  const frame = useCurrentFrame();
  // Beat 4: the field dims in unison under the big decode, then releases.
  const dim = interpolate(frame, [210, 226, 262, 278], [0, 1, 1, 0], {
    ...clampOpts,
    easing: Easing.inOut(Easing.quad),
  });
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <Rain dim={dim} />
      <LineBand text="wake up" top="44%" lockAt={75} releaseAt={138} />
      <LineBand
        text="follow the white rabbit"
        top="52%"
        lockAt={150}
        releaseAt={196}
        fontSize={38}
      />
      <LineBand
        text="it's just useCurrentFrame()"
        top="46%"
        lockAt={214}
        releaseAt={262}
        fontSize={40}
      />
      <Sequence from={278}>
        <Lockup />
      </Sequence>
    </AbsoluteFill>
  );
};
