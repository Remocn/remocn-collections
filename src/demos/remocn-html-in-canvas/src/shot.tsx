import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";

import { PerWordCrossfade } from "./components/remocn/per-word-crossfade";
import { ShortSlideRight } from "./components/remocn/short-slide-right";
import { MONO, SANS } from "./fonts";
import { type Tone, clampOpts, palette } from "./theme";

// ===========================================================================
// THE SHOT — the one object the whole film handles.
//
// This was a safe-frame rectangle with corner ticks and a headline inside it,
// and it was the reason the film read as static: a bordered card is a POSTER,
// and fifteen posters in a row is a slideshow however the boundaries between
// them behave. The border also made the claim worse — the subject is a frame
// of video, and a frame of video does not have a frame drawn inside it.
//
// So there is no border now. It is an edge-to-edge editing surface with a
// timeline running along the bottom, and the timeline SCROLLS: clips travel
// right to left under a playhead that stays put, which is both what an editor
// actually looks like and the cheapest honest way to make every frame differ
// from the last one.
//
// That matters beyond taste. `ascii-render` and `halftone-print` re-measure the
// picture every frame — held over a frozen surface they had nothing to
// re-measure, so ten filters all looked like ten stills.
//
// Every beat renders this same component. Only its copy changes, and once, its
// tone: `halftone-print` needs a light scene or the screen saturates and
// disappears, so the print beat prints on paper.
// ===========================================================================

const W = 1920;
const H = 1080;

const BAR_TOP = 72; //         top chrome, flush to the edge
const RAIL_H = 244; //         timeline, flush to the bottom
const RAIL_TOP = H - RAIL_H;
const GUTTER = 46;

const PLAYHEAD_X = 0.38; //    fraction of the width — fixed, the clips move
const SCROLL_PX = 2.6; //      timeline travel per frame
const PERIOD = 1600; //        clip pattern length; travel wraps on it
const TICK_GAP = 40;

const BAR_COUNT = 34; //       narrow enough to read as a meter, not a chart
const STRIP_PITCH = 198; //    filmstrip tile pitch
const STRIP_H = 122;
const STRIP_RATE = 0.55; //    slower than the timeline — parallax, not a sheet

/** One loop of the edit. Widths sum to PERIOD so the scroll is seamless. */
const CLIPS: { w: number; label: string; lit?: boolean }[] = [
  { w: 300, label: "shot_014" },
  { w: 180, label: "grade" },
  { w: 420, label: "titles", lit: true },
  { w: 240, label: "shot_015" },
  { w: 160, label: "vhs" },
  { w: 300, label: "shot_016" },
];

/**
 * A travelling wave, deterministic in the film's own clock — two incommensurate
 * harmonics so the pattern never visibly repeats inside a 56-second film, and
 * no wall-clock or random anywhere, so a parallel render is seam-free.
 *
 * Deliberately not a pulse: the bars do not breathe in place, the shape moves
 * sideways through them.
 */
const level = (i: number, t: number): number => {
  const a = Math.sin(i * 0.62 + t * 0.075);
  const b = Math.sin(i * 1.77 - t * 0.116);
  return Math.min(1, Math.max(0.07, 0.46 + 0.3 * a + 0.17 * b));
};

export type ShotProps = {
  headline: string;
  /** Mono line under the headline. Empty string hides the slot entirely. */
  sub?: string;
  /** Takes the sub slot over when it needs a component instead of a string. */
  subSlot?: React.ReactNode;
  /** Frames to hold the headline back, counted from this shot's own clock. */
  headlineDelay?: number;
  /**
   * A second headline, swapped in on this scene's own clock without a cut.
   * The surface underneath does not move, so the swap reads as the line
   * changing its mind rather than as a new scene — which is the only way to
   * land a payoff on a picture you are trying to prove never changed.
   */
  swapAt?: number;
  swapTo?: string;
  tone?: Tone;
  /**
   * The film frame this scene starts on. Everything alive in here reads
   * `clockOffset + local`, so it keeps running across every cut instead of
   * resetting inside each Sequence.
   */
  clockOffset: number;
  /**
   * Internal pre-roll. A boundary that carries this scene in leaves it blind
   * for its first frames, so the shot starts part-assembled and already moving.
   */
  lead?: number;
};

// A frame count as an edit-suite timecode. Offset so it reads as a real cut
// rather than as something that started when the video did.
const timecode = (frame: number): string => {
  const total = frame + 30 * 12 + 7;
  const ff = total % 30;
  const ss = Math.floor(total / 30) % 60;
  const mm = Math.floor(total / (30 * 60)) % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `00:${pad(mm)}:${pad(ss)}:${pad(ff)}`;
};

const wrap = (v: number, m: number) => ((v % m) + m) % m;

// ---- the sub line, and the box anything covering it must use ---------------
const SUB_TOP = 498;
const SUB_H = 46;
const SUB_SIZE = 26;

/** Canvas-measured, with a monospace advance as the fallback before load. */
const measureMono = (text: string, size: number): number => {
  const fallback = text.length * size * 0.6;
  if (typeof document === "undefined") return fallback;
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return fallback;
  ctx.font = `400 ${size}px ${MONO}`;
  const w = ctx.measureText(text).width;
  return w > 0 ? w : fallback;
};

/**
 * The box the sub line actually occupies, in composition coordinates.
 *
 * `pixelate-region` takes a rect, and a rect typed by hand against a layout is
 * a rect that silently stops covering the thing it was drawn for the moment
 * the layout moves. That is not a cosmetic bug in a component whose entire job
 * is redaction — it already happened once here, when this surface was rebuilt
 * and the sub line went from y530 to y498 while the rect stayed put, leaving
 * the key legible and the mosaic sitting under it.
 *
 * So the rect is derived here, beside the slot it covers, and measured rather
 * than assumed. The two cannot drift apart.
 */
export const subSlotRect = (text: string, pad = 16) => {
  const width = measureMono(text, SUB_SIZE) + pad * 2;
  const height = SUB_SIZE * 1.4 + pad * 2;
  return {
    x: Math.round(W / 2 - width / 2),
    y: Math.round(SUB_TOP + SUB_H / 2 - height / 2),
    width: Math.round(width),
    height: Math.round(height),
  };
};

const ShotBody: React.FC<Omit<ShotProps, "lead">> = ({
  headline,
  sub = "",
  subSlot,
  headlineDelay = 0,
  swapAt,
  swapTo,
  tone = "dark",
  clockOffset,
}) => {
  const f = useCurrentFrame();
  const c = palette(tone);

  const chromeIn = interpolate(f, [2, 18], [0, 1], clampOpts);
  const railIn = interpolate(f, [6, 26], [0, 1], clampOpts);
  const dataIn = interpolate(f, [12, 30], [0, 1], clampOpts);

  // Everything alive in this frame runs on the FILM's clock, not the scene's.
  // A cut inside the montage must not restart the timeline — if it did, every
  // hard cut would read as a new shot rather than as the same shot under a new
  // treatment, which is the one thing Act III cannot afford.
  const filmFrame = clockOffset + f;
  const scroll = -wrap(filmFrame * SCROLL_PX, PERIOD);
  const stripTravel = filmFrame * SCROLL_PX * STRIP_RATE;
  const drift = wrap(filmFrame * 0.34, 26);

  const mono = (size: number, color: string): React.CSSProperties => ({
    fontFamily: MONO,
    fontSize: size,
    fontWeight: 400,
    color,
  });

  // Two copies of the loop, so a clip leaving the left edge is already
  // re-entering from the right and the scroll never shows a seam.
  const lane = [0, PERIOD].flatMap((base) => {
    let x = base;
    return CLIPS.map((clip) => {
      const at = x;
      x += clip.w;
      return { ...clip, x: at, key: `${base}-${at}` };
    });
  });

  return (
    // AbsoluteFill, not a bare `inset: 0` div. This element is what a canvas
    // transition or filter hands to `captureElementImage`, and inside an
    // html-in-canvas subtree `inset: 0` alone resolves to a zero-sized box —
    // the capture comes back fully transparent and the scene renders as
    // nothing, silently. An explicit width/height is what makes it capturable.
    <AbsoluteFill
      style={{
        background: c.ground,
        overflow: "hidden",
        fontFamily: SANS,
        display: "block",
      }}
    >
      {/* The ground drifts. It is the only thing moving in the middle third,
          and without it the filters that read a neighbourhood of pixels have a
          dead centre of frame to work on. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `radial-gradient(${c.rule} 1px, transparent 1px)`,
          backgroundSize: "26px 26px",
          backgroundPosition: `${drift}px ${drift * 0.6}px`,
          // On paper the screen already covers the sheet in dots; a second dot
          // field underneath it just reads as noise.
          opacity: tone === "paper" ? 0.25 : 0.5,
        }}
      />

      {/* ---- top chrome, flush to the edge ------------------------------- */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: BAR_TOP,
          borderBottom: `1px solid ${c.rule}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: `0 ${GUTTER}px`,
          opacity: chromeIn,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 11,
              height: 11,
              borderRadius: 11,
              background: c.accent,
            }}
          />
          <span style={mono(21, c.muted)}>remocn</span>
          <span style={mono(21, c.faint)}>/</span>
          <span style={mono(21, c.faint)}>html-in-canvas.mp4</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <span style={mono(21, c.faint)}>1920 × 1080 · 30 fps</span>
          <span
            style={{
              ...mono(22, c.muted),
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {timecode(filmFrame)}
          </span>
        </div>
      </div>

      {/* ---- the headline, in its own positioned box --------------------- */}
      <div
        style={{ position: "absolute", left: 0, right: 0, top: 340, height: 150 }}
      >
        <Sequence
          from={headlineDelay}
          durationInFrames={
            swapAt !== undefined ? Math.max(1, swapAt - headlineDelay) : undefined
          }
          layout="none"
        >
          <ShortSlideRight
            text={headline}
            fontSize={78}
            fontWeight={400}
            color={c.ink}
            distance={26}
            staggerDelay={3}
          />
        </Sequence>
        {/* The crossfade shows its `from` text at full opacity on its own first
            frame, so it takes over from the slide with nothing to blend — the
            handoff is invisible and only the swap that follows is an event. */}
        {swapAt !== undefined && swapTo ? (
          <Sequence from={swapAt} layout="none">
            <PerWordCrossfade
              fromText={headline}
              toText={swapTo}
              fontSize={78}
              fontWeight={400}
              color={c.ink}
            />
          </Sequence>
        ) : null}
      </div>

      {subSlot ? (
        <div
          style={{ position: "absolute", left: 0, right: 0, top: 492, height: 60 }}
        >
          {subSlot}
        </div>
      ) : sub ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: SUB_TOP,
            height: SUB_H,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: interpolate(f, [14, 28], [0, 1], clampOpts),
          }}
        >
          <span style={mono(SUB_SIZE, c.muted)}>{sub}</span>
        </div>
      ) : null}

      {/* ---- the filmstrip ----------------------------------------------- */}
      {/* The band between the headline and the timeline was dead space, and
          dead space in the middle of the frame is most of what "static" means
          — it is also exactly where a filter has the least to work on. This
          travels at a different rate from the timeline below it: two speeds
          read as depth, one speed reads as a single sliding sheet. Each tile's
          content is keyed to its absolute index, so a frame does not change
          as it passes — filmstrips do not animate, they move. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 626,
          height: STRIP_H,
          opacity: railIn * 0.9,
        }}
      >
        {Array.from({ length: Math.ceil(W / STRIP_PITCH) + 2 }, (_, i) => {
          const idx = Math.floor(stripTravel / STRIP_PITCH) + i;
          const x = i * STRIP_PITCH - wrap(stripTravel, STRIP_PITCH);
          const lit = Math.abs(x + STRIP_PITCH / 2 - W * PLAYHEAD_X) < STRIP_PITCH / 2;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x,
                top: 0,
                width: STRIP_PITCH - 10,
                height: STRIP_H,
                border: `1px solid ${c.rule}`,
                borderRadius: 4,
                overflow: "hidden",
                background: tone === "paper" ? "rgba(0,0,0,0.03)" : "rgba(255,255,255,0.02)",
              }}
            >
              {[0, 1, 2].map((r) => (
                <div
                  key={r}
                  style={{
                    position: "absolute",
                    left: 14,
                    top: 22 + r * 26,
                    width: `${28 + 52 * Math.abs(Math.sin(idx * 1.31 + r * 2.1))}%`,
                    height: 12,
                    borderRadius: 2,
                    background: lit && r === 1 ? c.accent : c.block,
                    opacity: lit && r === 1 ? 0.85 : 0.7,
                  }}
                />
              ))}
              <span
                style={{
                  position: "absolute",
                  left: 14,
                  bottom: 10,
                  ...mono(15, c.faint),
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {String(1000 + idx * 7).slice(-4)}
              </span>
            </div>
          );
        })}
      </div>

      {/* ---- the timeline, flush to the bottom --------------------------- */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: RAIL_TOP,
          height: RAIL_H,
          borderTop: `1px solid ${c.rule}`,
          overflow: "hidden",
          opacity: railIn,
        }}
      >
        {/* ruler */}
        <div style={{ position: "absolute", left: 0, top: 0, height: 34, right: 0 }}>
          {Array.from({ length: Math.ceil(W / TICK_GAP) + 2 }, (_, i) => {
            const x = wrap(i * TICK_GAP + scroll, W + TICK_GAP) - TICK_GAP;
            const major = (i * TICK_GAP + Math.round(-scroll)) % 200 < TICK_GAP;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: x,
                  top: 0,
                  width: 1,
                  height: major ? 18 : 9,
                  background: c.rule,
                }}
              />
            );
          })}
        </div>

        {/* clip lane */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 44, height: 74 }}>
          {lane.map((clip) => (
            <div
              key={clip.key}
              style={{
                position: "absolute",
                left: clip.x + scroll,
                top: 0,
                width: clip.w - 6,
                height: 74,
                borderRadius: 5,
                background: clip.lit ? c.accent : c.block,
                opacity: clip.lit ? 0.85 : 0.55,
                display: "flex",
                alignItems: "center",
                paddingLeft: 16,
              }}
            >
              <span
                style={mono(19, clip.lit ? c.ground : c.muted)}
              >
                {clip.label}
              </span>
            </div>
          ))}
        </div>

        {/* audio lane — the meter the treatments actually chew on */}
        <div
          style={{
            position: "absolute",
            left: GUTTER,
            right: GUTTER,
            top: 132,
            height: 76,
            display: "flex",
            alignItems: "flex-end",
            gap: 6,
          }}
        >
          {Array.from({ length: BAR_COUNT }, (_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: `${level(i, filmFrame) * dataIn * 100}%`,
                borderRadius: 3,
                background:
                  i === Math.round(PLAYHEAD_X * (BAR_COUNT - 1))
                    ? c.accent
                    : c.block,
              }}
            />
          ))}
        </div>

        {/* The playhead does not move — the edit moves past it. A line that
            travels across a still frame is one moving thing; a still line with
            the whole timeline running under it is the surface itself playing. */}
        <div
          style={{
            position: "absolute",
            left: W * PLAYHEAD_X,
            top: 0,
            width: 2,
            height: RAIL_H,
            background: c.accent,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: W * PLAYHEAD_X - 7,
            top: 0,
            width: 16,
            height: 10,
            background: c.accent,
          }}
        />
        <span
          style={{
            position: "absolute",
            left: W * PLAYHEAD_X + 14,
            top: 214,
            ...mono(18, c.faint),
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {timecode(filmFrame)}
        </span>
      </div>
    </AbsoluteFill>
  );
};

/**
 * A negative `from` starts the shot's clock before the scene does, so a
 * boundary that carries this in finds it already mid-assembly instead of blank
 * for a dozen frames. The offset is subtracted back out of `clockOffset`, which
 * has to keep reading the film's clock rather than the pre-roll's.
 */
export const Shot: React.FC<ShotProps> = ({ lead = 0, ...rest }) =>
  lead > 0 ? (
    <Sequence from={-lead} layout="none">
      <ShotBody
        {...rest}
        // `swapAt` is quoted in scene frames by every caller, but the pre-roll
        // has already advanced this body's own clock past it. Carry the lead
        // so a swap still lands where the scene asked for it.
        swapAt={rest.swapAt === undefined ? undefined : rest.swapAt + lead}
        clockOffset={rest.clockOffset - lead}
      />
    </Sequence>
  ) : (
    <ShotBody {...rest} />
  );
