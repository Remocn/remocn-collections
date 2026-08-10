import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  random,
  useCurrentFrame,
} from "remotion";

import { PerWordCrossfade } from "../components/remocn/per-word-crossfade";
import { ShaderDotGrid } from "../components/remocn/shader-dot-grid";
import { ShimmerSweep } from "../components/remocn/shimmer-sweep";
import { ShortSlideRight } from "../components/remocn/short-slide-right";
import { MONO } from "../fonts";
import { FAINT, INK, LIME, MUTED, OBSIDIAN, clampOpts } from "../theme";

// ===========================================================================
// Act I — one pixel.
//
// The film's whole argument is a coordinate. A CSS filter writes an output
// pixel from the colour that is already at that pixel; html-in-canvas lets it
// be written from a *different* one. Everything the release ships is that, at
// scale — so the film starts at scale one, with a single lit cell, and the
// readout under it names the coordinate it is reading from.
//
// The turn is that readout changing. Nothing else in Act I is asked to carry
// the idea: the pixel is caged (three CSS declarations, none of which move it),
// then a colour arrives from somewhere it could not have reached, and the
// number under it is a different number. That is the product.
//
// The ground is `shader-dot-grid`, new for this film — the lattice is a
// coordinate system, so it holds perfectly still until the field goes live,
// which is the only place in the act anything drifts.
// ===========================================================================

const W = 1920;
const H = 1080;

// Lattice pitch. A dot grid puts its cell centres half a gap off the frame
// centre by construction, so the frame centre is a corner between four cells
// and nothing can sit exactly on it. The shader is shifted half a gap in both
// axes to fix that: `node(0, 0)` is then dead centre, which is where
// `tv-power-off` pinches the picture down to a phosphor dot 55 seconds later.
// The film opens and closes on the same coordinate, to the pixel.
const G = 44;
const PHASE_X = -G / (2 * W);
const PHASE_Y = G / (2 * H);

const node = (n: number, m: number): [number, number] => [
  W / 2 + G * n,
  H / 2 - G * m,
];

const HERO = node(0, 0); //          the pixel — the centre of the frame
const CELL = 30; //                  drawn size of a lit cell
const BRACKET = 34; //               half-width of the cage around it

/**
 * The opening move. The film starts inside the lattice and pulls back to it —
 * one pixel large enough to be an object, becoming one cell of a grid. It is
 * the only camera in the act and it is over before the claim lands, because a
 * move that is still running while you are reading is a move you are fighting.
 *
 * Applied as ARITHMETIC on every lattice coordinate rather than as a CSS
 * transform on a wrapper: a full-frame transformed group opens a stacking
 * context over the WebGL ground, and under headless ANGLE that silently drops
 * the shader out of the composite. Scaling the numbers costs a few lines and
 * cannot fail that way.
 */
const ZOOM_FROM = 2.6;
const ZOOM_SETTLED = 118;

/** Scale a lattice point about the frame centre, which is where HERO sits. */
const at = (p: [number, number], z: number): [number, number] => [
  W / 2 + (p[0] - W / 2) * z,
  H / 2 + (p[1] - H / 2) * z,
];

// --- the act's clock --------------------------------------------------------
const HERO_IN = 14;
const BRACKET_IN = 40;
const READOUT_IN = 54;
const CLAIM_IN = 70;
const DECLS_AT = [88, 118, 148]; //  the three CSS treatments, in place
const DECL_HOLD = 26;
const TURN_AT = 176; //              the claim gives way
const TAP_AT = 190; //               the colour leaves its cell
const TAP_TRAVEL = 16;
const TAP_2_AT = 224;
const SWARM_AT = 258;
const NAME_AT = 276;

export const PIXEL_FRAMES = 344;

/** Where each CSS declaration lands, and what it does to the cell it cannot move. */
const DECLS = [
  { text: "filter: blur(6px)", blur: 7, brightness: 1, hue: 0 },
  { text: "filter: brightness(1.7)", blur: 0, brightness: 1.7, hue: 0 },
  { text: "filter: hue-rotate(80deg)", blur: 0, brightness: 1, hue: 80 },
];

/**
 * The two cells the hero reads from once it is allowed to. Both sit above the
 * headline band: the copy runs from y700 and a source cell at y760 lands on
 * the word it is meant to be illustrating, and its tap line then crosses the
 * type on the way in. They read as opposite sides of the frame, which is the
 * difference that matters — not opposite heights.
 */
const SOURCES = [
  { at: TAP_AT, from: node(-9, 4), color: "#8dd7e8" },
  { at: TAP_2_AT, from: node(9, 2), color: "#e8c58d" },
];

/**
 * Deterministic swarm: every tap is a pure function of its index. Rows −3…1
 * are skipped — that band is where the name lands, and reads crossing type is
 * clutter rather than density.
 */
const SWARM = Array.from({ length: 18 }, (_, i) => {
  const below = random(`side-${i}`) < 0.5;
  const row = (r: number) => (below ? 2 + r : -4 - r);
  const fx = Math.round(random(`sx-${i}`) * 20 - 10);
  const fy = row(Math.floor(random(`sy-${i}`) * 5));
  const tx = fx + Math.round(random(`dx-${i}`) * 10 - 5);
  const ty = fy + (below ? 1 : -1) * Math.floor(random(`dy-${i}`) * 3);
  return {
    from: node(fx, fy),
    to: node(tx, ty),
    at: SWARM_AT + Math.floor(random(`at-${i}`) * 40),
  };
});

const monoStyle = (size: number, color: string): React.CSSProperties => ({
  fontFamily: MONO,
  fontSize: size,
  fontWeight: 400,
  color,
  fontVariantNumeric: "tabular-nums",
});

/** A lit cell. Square, because at this magnification a pixel is a square. */
const Cell: React.FC<{
  at: [number, number];
  color: string;
  size?: number;
  opacity?: number;
  scale?: number;
  filter?: string;
}> = ({ at, color, size = CELL, opacity = 1, scale = 1, filter }) => (
  <div
    style={{
      position: "absolute",
      left: at[0] - size / 2,
      top: at[1] - size / 2,
      width: size,
      height: size,
      background: color,
      opacity,
      // Only when it is actually scaling: `scale(1)` still promotes the cell
      // to its own layer, and there are three dozen of these on screen.
      transform: scale === 1 ? undefined : `scale(${scale})`,
      filter,
    }}
  />
);

/**
 * The cage. Four corner ticks around the hero cell, drawn on once and then
 * held — they are what makes "the colour changed but the cell did not move"
 * a thing you can see rather than a thing you are told.
 */
const Cage: React.FC<{ draw: number; fade: number; bracket: number }> = ({
  draw,
  fade,
  bracket: BRACKET,
}) => {
  const [cx, cy] = HERO;
  const arm = Math.round(BRACKET * 0.32);
  const corners = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ];
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      style={{ position: "absolute", inset: 0 }}
    >
      {corners.map(([sx, sy]) => (
        <path
          key={`${sx}${sy}`}
          d={`M ${cx + sx * BRACKET} ${cy + sy * (BRACKET - arm)} L ${cx + sx * BRACKET} ${cy + sy * BRACKET} L ${cx + sx * (BRACKET - arm)} ${cy + sy * BRACKET}`}
          fill="none"
          stroke={FAINT}
          strokeWidth={2}
          strokeOpacity={fade}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - draw}
        />
      ))}
    </svg>
  );
};

/**
 * A read in flight: how far the sampled colour has travelled toward the cell
 * being written.
 */
type Reach = {
  from: [number, number];
  head: [number, number];
  color: string;
  width: number;
};

const reach = (
  from: [number, number],
  to: [number, number],
  progress: number,
  color: string,
  width = 2,
): Reach | null =>
  progress <= 0
    ? null
    : {
        from,
        head: [
          from[0] + (to[0] - from[0]) * progress,
          from[1] + (to[1] - from[1]) * progress,
        ],
        color,
        width,
      };

/**
 * Every line in one surface. One `<svg>` per group, not one per read: a
 * full-frame SVG is a full-frame layer, and stacking eighteen of them over a
 * WebGL canvas is enough for the compositor to stop painting what is under
 * them — the lattice and the reads themselves both drop out, on a threshold
 * that moves with how many reads happen to be in flight.
 */
const Reads: React.FC<{ reaches: (Reach | null)[]; fade?: number }> = ({
  reaches,
  fade = 1,
}) => (
  <svg
    viewBox={`0 0 ${W} ${H}`}
    width={W}
    height={H}
    style={{ position: "absolute", inset: 0 }}
  >
    {reaches.map((r, i) =>
      r ? (
        <line
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed-length list
          key={i}
          x1={r.from[0]}
          y1={r.from[1]}
          x2={r.head[0]}
          y2={r.head[1]}
          stroke={r.color}
          strokeWidth={r.width}
          opacity={0.55 * fade}
        />
      ) : null,
    )}
  </svg>
);

export const PixelScene: React.FC = () => {
  const f = useCurrentFrame();

  const groundIn = interpolate(f, [0, 26], [0, 1], clampOpts);

  const zoom = interpolate(f, [0, ZOOM_SETTLED], [ZOOM_FROM, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const z = (p: [number, number]) => at(p, zoom);

  // The lattice is a coordinate system, so it is still. `speed` opens only when
  // the field goes live, which turns the drift on without remounting the shader
  // — travel is `drift · t · speed`, and a zero multiplier is a zero travel.
  const latticeSpeed = interpolate(f, [SWARM_AT, SWARM_AT + 46], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });

  const heroIn = interpolate(f, [HERO_IN, HERO_IN + 18], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const heroScale = interpolate(heroIn, [0, 1], [0.4, 1]);

  const cageDraw = interpolate(f, [BRACKET_IN, BRACKET_IN + 18], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });

  // Which CSS declaration owns the cell right now, if any.
  const declIndex = DECLS.reduce(
    (found, _, i) =>
      f >= DECLS_AT[i] && f < DECLS_AT[i] + DECL_HOLD ? i : found,
    -1,
  );
  const decl = declIndex >= 0 ? DECLS[declIndex] : null;
  const declRamp = decl
    ? interpolate(f - DECLS_AT[declIndex], [0, 8, DECL_HOLD - 6, DECL_HOLD], [0, 1, 1, 0], clampOpts)
    : 0;

  // Whatever the hero is currently showing. Before the turn that is always a
  // function of its own colour; after it, it is a colour from another cell.
  const landed = SOURCES.filter((s) => f >= s.at + TAP_TRAVEL);
  const heroColor = landed.length ? landed[landed.length - 1].color : LIME;
  const source = landed.length
    ? landed[landed.length - 1].from
    : (HERO as [number, number]);

  const heroFilter = decl
    ? `blur(${decl.blur * declRamp}px) brightness(${1 + (decl.brightness - 1) * declRamp}) hue-rotate(${decl.hue * declRamp}deg)`
    : undefined;

  const readoutIn = interpolate(f, [READOUT_IN, READOUT_IN + 14], [0, 1], clampOpts);
  // The readout is the argument. It flickers on the frame the colour lands,
  // because that is the only thing in the act that actually changed.
  const justLanded = SOURCES.some(
    (s) => f >= s.at + TAP_TRAVEL && f < s.at + TAP_TRAVEL + 4,
  );

  const swarmFade = interpolate(f, [SWARM_AT + 54, SWARM_AT + 76], [1, 0.35], clampOpts);
  const heroFade = interpolate(f, [SWARM_AT + 30, SWARM_AT + 54], [1, 0], clampOpts);
  const chromeOut = interpolate(f, [SWARM_AT - 12, SWARM_AT + 14], [1, 0], clampOpts);

  return (
    <AbsoluteFill style={{ background: OBSIDIAN, overflow: "hidden", display: "block" }}>
      <AbsoluteFill style={{ opacity: groundIn }}>
        <ShaderDotGrid
          colorBack={OBSIDIAN}
          colorFill="#2e2d3a"
          colorStroke="#2e2d3a"
          size={3}
          gapX={G}
          gapY={G}
          drift={26}
          driftAngle={196}
          speed={latticeSpeed}
          scale={zoom}
          // The offset is folded in before the shader divides by scale, so the
          // half-gap that puts a cell dead centre has to be scaled with it or
          // the lattice slides off the hero as the camera pulls back.
          offsetX={PHASE_X * zoom}
          offsetY={PHASE_Y * zoom}
        />
      </AbsoluteFill>

      {/* The swarm: the same read, everywhere at once. This is the only thing
          in the act that is not the hero, and it arrives once the hero has
          finished making the point. */}
      {/* Every fade below is applied per element rather than to a wrapper. An
          `opacity` under 1 on a group spanning the frame opens a stacking
          context over the WebGL ground, and under headless ANGLE that drops
          the shader — and everything else painted before it — out of the
          composite entirely. It fails silently and only past the frame where
          the fade first leaves 1, which is a long way from where you look. */}
      <Reads
        reaches={SWARM.map((tap) =>
          reach(
            z(tap.from),
            z(tap.to),
            interpolate(f - tap.at, [0, 12], [0, 1], clampOpts),
            LIME,
            1.5,
          ),
        )}
        fade={swarmFade}
      />
      {SWARM.map((tap, i) => {
        const local = f - tap.at;
        if (local < 0) return null;
        const lit = interpolate(local, [12, 18], [0, 1], clampOpts);
        return (
          <React.Fragment key={`${tap.at}-${i}`}>
            <Cell
              at={z(tap.from)}
              color={MUTED}
              size={14 * zoom}
              opacity={0.5 * swarmFade}
            />
            <Cell
              at={z(tap.to)}
              color={LIME}
              size={18 * zoom}
              opacity={lit * swarmFade}
            />
          </React.Fragment>
        );
      })}

      {/* The two named reads, and the cell they write into. */}
      <Reads
        reaches={SOURCES.map((s) =>
          reach(
            z(s.from),
            HERO,
            interpolate(f - s.at, [0, TAP_TRAVEL], [0, 1], clampOpts),
            s.color,
          ),
        )}
        fade={heroFade}
      />
      {SOURCES.map((s) => {
        const local = f - s.at;
        if (local < 0) return null;
        const progress = interpolate(local, [0, TAP_TRAVEL], [0, 1], clampOpts);
        const sourceLit = interpolate(local, [-8, 2], [0, 1], clampOpts);
        const from = z(s.from);
        const head: [number, number] = [
          from[0] + (HERO[0] - from[0]) * progress,
          from[1] + (HERO[1] - from[1]) * progress,
        ];
        return (
          <React.Fragment key={s.at}>
            <Cell
              at={from}
              color={s.color}
              size={CELL * zoom}
              opacity={sourceLit * 0.9 * heroFade}
            />
            <Cell
              at={head}
              color={s.color}
              size={10 * zoom}
              opacity={heroFade}
            />
          </React.Fragment>
        );
      })}

      <Cage
        draw={cageDraw}
        fade={chromeOut * heroFade}
        bracket={BRACKET * zoom}
      />
      <Cell
        at={HERO}
        color={heroColor}
        size={CELL * zoom}
        opacity={heroIn * heroFade}
        scale={heroScale}
        filter={heroFilter}
      />

      {/* The coordinate the cell is reading from. Before the turn it is its
          own; after it, it is not — and that difference is the release. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          // Hung off the cage rather than the cell, so it clears the bracket
          // while the camera is still pulling back.
          top: HERO[1] + BRACKET * zoom + 28,
          display: "flex",
          justifyContent: "center",
          gap: 12,
          opacity: readoutIn * chromeOut * heroFade,
          ...monoStyle(24, justLanded ? INK : MUTED),
        }}
      >
        <span style={{ color: FAINT }}>reads</span>
        <span>
          {Math.round(source[0])}, {Math.round(source[1])}
        </span>
      </div>

      {/* --- the claim, and the turn ------------------------------------- */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 700, height: 110 }}>
        <Sequence from={CLAIM_IN} durationInFrames={TURN_AT - CLAIM_IN} layout="none">
          <ShortSlideRight
            text="A filter reads the colour under it."
            fontSize={68}
            fontWeight={400}
            color={INK}
            distance={26}
            staggerDelay={3}
          />
        </Sequence>
        <Sequence from={TURN_AT} durationInFrames={SWARM_AT - TURN_AT} layout="none">
          <PerWordCrossfade
            fromText="A filter reads the colour under it."
            toText="Let it read somewhere else."
            fontSize={68}
            fontWeight={400}
            color={INK}
          />
        </Sequence>
      </div>

      {/* The declarations that cannot move it. Each one hard-cuts to the next
          — a swap at rest reads as a new line, not as a line animating. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 828,
          display: "flex",
          justifyContent: "center",
          ...monoStyle(28, MUTED),
          opacity: decl ? declRamp : 0,
        }}
      >
        {decl?.text ?? ""}
      </div>

      {/* --- the name ------------------------------------------------------ */}
      <Sequence from={NAME_AT} layout="none">
        <div style={{ position: "absolute", left: 0, right: 0, top: 486, height: 120 }}>
          <ShimmerSweep
            text="html-in-canvas"
            fontSize={92}
            fontWeight={400}
            baseColor={INK}
            shineColor={LIME}
          />
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 632,
            display: "flex",
            justifyContent: "center",
            ...monoStyle(26, MUTED),
            opacity: interpolate(f - NAME_AT, [18, 34], [0, 1], clampOpts),
          }}
        >
          The browser hands you the pixels.
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};
