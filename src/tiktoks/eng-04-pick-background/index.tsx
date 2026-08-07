import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { MicroScaleFade } from "@/components/remocn/micro-scale-fade";
import { PerWordCrossfade } from "@/components/remocn/per-word-crossfade";
import { ShaderDithering } from "@/components/remocn/shader-dithering";
import { ShaderGodRays } from "@/components/remocn/shader-god-rays";
import { ShaderMetaballs } from "@/components/remocn/shader-metaballs";
import { ShaderVoronoi } from "@/components/remocn/shader-voronoi";

// ENG-04 — Pick my next background (REM-64). "Engagement bait", episode 4.
//
// Four shaders, four quadrants, one canvas each, all four running from f0 to
// the last frame — never unmounted, never restarted. A solo is not a cut to
// another scene: the option's own window OPENS to the full frame and closes
// again, so the other three are provably still running when the grid comes
// back. That is the brief's Direction note taken literally, and it is also
// the only structure that survives the render:
//
//   1. `zoom-blur` (the brief's transition pick) is a full-frame wrapper with
//      opacity < 1 and a CSS blur. Above a WebGL canvas under headless ANGLE
//      that silently drops the shader — and everything painted before it —
//      out of the composite.
//   2. A TransitionSeries solo would unmount the grid, which is exactly what
//      the brief says not to do.
//
// So the move is geometric: the window's rect and the field's offset animate
// against each other. The field is always painted in composition coordinates,
// so a tile is a crop, not a thumbnail — no scaling, no resampling, and every
// quadrant is showing its shader at delivery resolution the whole time.
//
// f0–48 hook over the live grid · f48–228 four solos of 45f · f228–276 vote ·
// f276–330 the promise crossfades in over the running grid · f330–360 lockup.
export const ENG04_PICK_BACKGROUND_DURATION = 360;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "700"],
});

const SANS_STACK = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;

const W = 1080;
const H = 1920;
const HALF_W = W / 2;
const HALF_H = H / 2;

const WHITE = "#fafafa";
const SCRIM = "6, 6, 10";

const HOOK_IN = 4;
const HOOK_OUT = 34;
const TOUR_AT = 48;
const SLOT = 45;
const OPEN_F = 12;
const HOLD_F = 24;
const CLOSE_F = 6;
const VOTE_AT = TOUR_AT + 4 * SLOT; // 228
const PROMISE_AT = 276;
const LOCKUP_AT = 330;

const HOOK_L1 = "You pick";
const HOOK_L2 = "my next background";
const VOTE_TEXT = "Comment A B C or D";
const PROMISE_TEXT = "Winner is in the next video";

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const OPEN_EASE = Easing.bezier(0.22, 1, 0.36, 1);
const CLOSE_EASE = Easing.bezier(0.55, 0, 0.35, 1);

// The four contenders. Each renders at 1080x1920 — the tile is a window onto
// it, not a shrunken copy — and each field is centred on the same point, so
// in the grid the four worlds all face the middle of the screen, which is
// where the vote prompt lands.
type TileDef = {
  letter: string;
  x: number;
  y: number;
  shader: () => React.ReactNode;
};

const TILES: TileDef[] = [
  {
    letter: "A",
    x: 0,
    y: 0,
    // The technical pick: hard cell walls, structure you can read.
    shader: () => (
      <ShaderVoronoi
        speed={0.5}
        colors={["#312e81", "#5b4fe0", "#9a86ff"]}
        colorGap="#06060e"
        gap={0.055}
        distortion={0.38}
        glow={0.28}
      />
    ),
  },
  {
    letter: "B",
    x: HALF_W,
    y: 0,
    // The crowd-pleaser: warm light with a source that only the solo reveals
    // (the beam origin sits at the field centre, i.e. off this tile).
    shader: () => (
      <ShaderGodRays
        speed={0.4}
        colorBack="#0c0705"
        colorBloom="#ff7a2f"
        colors={["#ffb861", "#ff8a3d", "#ffe6c2", "#7a3d14"]}
        intensity={0.8}
        density={0.32}
        bloom={0.5}
      />
    ),
  },
  {
    letter: "C",
    x: 0,
    y: HALF_H,
    // The taste pick: no colour, just a black-and-white ordered dither.
    shader: () => (
      <ShaderDithering
        speed={0.6}
        colorBack="#050507"
        colorFront="#f2f2f5"
        shape="warp"
        type="4x4"
        size={3}
      />
    ),
  },
  {
    letter: "D",
    x: HALF_W,
    y: HALF_H,
    // The hypnotic one: fluid, no edges, nothing to read.
    shader: () => (
      // count/size tuned against the solo: at the component default (10 at
      // 0.83) two balls swallow the frame and read as flat shapes, not a
      // fluid — the merging is the whole appeal, so the balls have to be
      // small enough that several are in contact at once.
      <ShaderMetaballs
        speed={0.9}
        count={14}
        size={0.5}
        colorBack="#04100f"
        colors={["#2ce0c1", "#1f8fe0", "#7cf0d8"]}
      />
    ),
  },
];

// How open tile `index` is at `frame`, 0 = its quadrant, 1 = the full frame.
// Identical numbers for all four — a vote where one option got a longer look
// is a vote the comments would (correctly) call rigged.
const tileOpen = (frame: number, index: number) => {
  const t = frame - TOUR_AT - index * SLOT;
  if (t <= 0) return 0;
  if (t <= OPEN_F) {
    return interpolate(t, [0, OPEN_F], [0, 1], {
      ...clampOpts,
      easing: OPEN_EASE,
    });
  }
  if (t <= OPEN_F + HOLD_F) return 1;
  return interpolate(
    t,
    [OPEN_F + HOLD_F, OPEN_F + HOLD_F + CLOSE_F],
    [1, 0],
    { ...clampOpts, easing: CLOSE_EASE },
  );
};

const Tile: React.FC<{ tile: TileDef; index: number }> = ({ tile, index }) => {
  const frame = useCurrentFrame();
  const open = tileOpen(frame, index);

  // Rounded so the crop edge never lands on a half pixel: the field offset
  // subtracts the same integers back out, so the shader stays put to the
  // pixel while the window travels.
  const left = Math.round(interpolate(open, [0, 1], [tile.x, 0]));
  const top = Math.round(interpolate(open, [0, 1], [tile.y, 0]));
  const width = Math.round(interpolate(open, [0, 1], [HALF_W, W]));
  const height = Math.round(interpolate(open, [0, 1], [HALF_H, H]));

  // Where the field sits in composition space: at rest its centre is pinned
  // to the tile's centre (so the grid shows each shader's heart, not a
  // corner); fully open it is home at 0,0. The window doubles while the field
  // drifts a quarter frame — that parallax is the whole zoom gesture.
  const fieldX = Math.round(interpolate(open, [0, 1], [tile.x - HALF_W / 2, 0]));
  const fieldY = Math.round(interpolate(open, [0, 1], [tile.y - HALF_H / 2, 0]));

  const letterIn = interpolate(
    frame,
    [2 + index * 3, 18 + index * 3],
    [0, 1],
    clampOpts,
  );
  // The letters leave before the sign-off so the last card is the bare
  // lockup — and they fade back in at f0, which makes the wrap continuous.
  const letterOut = interpolate(
    frame,
    [LOCKUP_AT, LOCKUP_AT + 16],
    [1, 0],
    clampOpts,
  );
  const letterScale = interpolate(
    frame,
    [VOTE_AT, VOTE_AT + 16],
    [1, 1.34],
    { ...clampOpts, easing: OPEN_EASE },
  );

  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width,
        height,
        overflow: "hidden",
        zIndex: open > 0 ? 3 : 1,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: fieldX - left,
          top: fieldY - top,
          width: W,
          height: H,
        }}
      >
        {tile.shader()}
      </div>
      {/* The label lives inside the window, so it rides every move: tile
          centre → frame centre on the way in, and back on the way out. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span
          style={{
            fontFamily: SANS_STACK,
            fontSize: 96,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            color: WHITE,
            opacity: Math.min(letterIn, letterOut),
            transform: letterScale === 1 ? undefined : `scale(${letterScale})`,
            // Two haloes, not one: option C is a black-and-white dither, so
            // the label spends part of its life on a field brighter than
            // itself and a soft drop shadow alone would not hold it.
            textShadow:
              "0 0 22px rgba(0, 0, 0, 0.9), 0 6px 34px rgba(0, 0, 0, 0.6)",
          }}
        >
          {tile.letter}
        </span>
      </div>
    </div>
  );
};

// The seam. Two hairlines mark the grid as a grid; they dim to nothing the
// moment a window starts opening, because a solo has no quadrants.
const Seam: React.FC = () => {
  const frame = useCurrentFrame();
  const open = Math.max(...TILES.map((_, i) => tileOpen(frame, i)));
  const a = 0.3 * (1 - open);
  if (a <= 0.001) return null;
  const line = `rgba(255, 255, 255, ${a})`;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 4 }}>
      <div
        style={{
          position: "absolute",
          left: HALF_W - 1,
          top: 0,
          width: 2,
          height: H,
          backgroundColor: line,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: HALF_H - 1,
          width: W,
          height: 2,
          backgroundColor: line,
        }}
      />
    </div>
  );
};

// Legibility for the centre copy. Alpha animates inside rgba() — never CSS
// opacity on a layer this size over WebGL — and it is only up when there is
// something to read, so the solos stay clean.
const CentreScrim: React.FC = () => {
  const frame = useCurrentFrame();
  const a =
    frame < TOUR_AT
      ? interpolate(frame, [0, 10, HOOK_OUT, HOOK_OUT + 12], [0, 0.68, 0.68, 0], clampOpts)
      : interpolate(frame, [VOTE_AT - 6, VOTE_AT + 10], [0, 0.68], clampOpts);
  if (a <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 660,
        height: 600,
        zIndex: 5,
        background: `linear-gradient(to bottom, rgba(${SCRIM}, 0) 0%, rgba(${SCRIM}, ${a}) 34%, rgba(${SCRIM}, ${a}) 66%, rgba(${SCRIM}, 0) 100%)`,
      }}
    />
  );
};

// One centred line of copy in a bounded box. Everything here is a remocn text
// component; the box is what fades them out, and it is small enough that its
// opacity never touches the shaders underneath.
const CopyBox: React.FC<{
  top: number;
  height: number;
  opacity?: number;
  children: React.ReactNode;
}> = ({ top, height, opacity = 1, children }) => (
  <div
    style={{
      position: "absolute",
      left: 60,
      right: 60,
      top,
      height,
      zIndex: 6,
      opacity,
      filter: "drop-shadow(0 2px 18px rgba(0, 0, 0, 0.6))",
    }}
  >
    {children}
  </div>
);

const HookLines: React.FC = () => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [HOOK_OUT, HOOK_OUT + 10], [1, 0], clampOpts);
  return (
    <>
      <CopyBox top={806} height={104} opacity={out}>
        <MicroScaleFade
          text={HOOK_L1}
          fontSize={74}
          fontWeight={700}
          color={WHITE}
          speed={1.4}
        />
      </CopyBox>
      <CopyBox top={912} height={104} opacity={out}>
        <MicroScaleFade
          text={HOOK_L2}
          fontSize={74}
          fontWeight={700}
          color={WHITE}
          speed={1.1}
        />
      </CopyBox>
    </>
  );
};

// The vote prompt and the promise share one box and one component, so the
// second crossfade starts from glyphs that are already in the exact place the
// first one left them — per-word-crossfade lays words out with its own
// spacing, and a hand-set line would jump at the swap.
const VoteLine: React.FC = () => (
  <CopyBox top={900} height={120}>
    <PerWordCrossfade
      fromText=""
      toText={VOTE_TEXT}
      fontSize={64}
      fontWeight={700}
      color={WHITE}
      speed={1.5}
    />
  </CopyBox>
);

const PromiseLine: React.FC = () => {
  const frame = useCurrentFrame();
  const out = interpolate(
    frame,
    [LOCKUP_AT - PROMISE_AT, LOCKUP_AT - PROMISE_AT + 12],
    [1, 0],
    clampOpts,
  );
  return (
    <CopyBox top={900} height={120} opacity={out}>
      <PerWordCrossfade
        fromText={VOTE_TEXT}
        toText={PROMISE_TEXT}
        fontSize={64}
        fontWeight={700}
        color={WHITE}
        speed={1.15}
      />
    </CopyBox>
  );
};

// The remocn mark — the R letterform inlined from remocn-new-logo so the
// outro lockup needs no asset fetch. The R doubles as the wordmark's first
// letter ("R" + "emocn").
const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

// The series sign-off, landing on the point where the four fields meet.
// Enters on the x-axis (house rule: text never travels on Y) inside its own
// bounded box.
const OutroLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 18], [0, 1], {
    ...clampOpts,
    easing: OPEN_EASE,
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
        zIndex: 7,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: p,
        transform: `translateX(${x}px)`,
        filter: `blur(${blur}px) drop-shadow(0 2px 16px rgba(0, 0, 0, 0.6))`,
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

export const Eng04PickBackgroundDemo: React.FC = () => {
  return (
    <AbsoluteFill
      style={
        {
          backgroundColor: "#05050a",
          // micro-scale-fade and per-word-crossfade hardcode
          // `var(--font-geist-sans)` at the front of their stack; defining the
          // variable here pulls both of them onto the series face without
          // touching the components (inline styles can't be overridden by a
          // class, but a custom property inherits).
          "--font-geist-sans": SANS_FAMILY,
        } as React.CSSProperties
      }
    >
      {TILES.map((tile, i) => (
        <Tile key={tile.letter} tile={tile} index={i} />
      ))}
      <Seam />
      <CentreScrim />

      <Sequence from={HOOK_IN} durationInFrames={TOUR_AT - HOOK_IN} layout="none">
        <HookLines />
      </Sequence>
      <Sequence
        from={VOTE_AT}
        durationInFrames={PROMISE_AT - VOTE_AT}
        layout="none"
      >
        <VoteLine />
      </Sequence>
      <Sequence
        from={PROMISE_AT}
        durationInFrames={ENG04_PICK_BACKGROUND_DURATION - PROMISE_AT}
        layout="none"
      >
        <PromiseLine />
      </Sequence>
      <Sequence
        from={LOCKUP_AT}
        durationInFrames={ENG04_PICK_BACKGROUND_DURATION - LOCKUP_AT}
        layout="none"
      >
        <OutroLockup />
      </Sequence>
    </AbsoluteFill>
  );
};
