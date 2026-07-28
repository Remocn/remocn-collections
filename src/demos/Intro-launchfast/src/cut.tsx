import React from "react";
import { AbsoluteFill, Easing, interpolate, random } from "remotion";

import { CLAMP, EXPO_HARD } from "./motion";
import { Grain, Lattice } from "./stage";
import {
  AXIS,
  H,
  INK,
  PAPER,
  W,
  latticeInk,
  latticeSky,
} from "./theme";

/**
 * ===========================================================================
 * Boundaries
 * ===========================================================================
 *
 * Six mechanisms, and no two adjacent seams in the film use the same one. That
 * is the third linearity — a cut where every boundary is fade+slide becomes
 * predictable by the third scene no matter how good the easing inside each
 * scene is.
 *
 * Every boundary here obeys three shared rules:
 *
 *  1. THE PLATE NEVER TRAVELS. Content moves; the ground either cross-fades in
 *     place or is carried by a wipe front. Sliding a flat colour edge across a
 *     dot lattice tears.
 *
 *  2. THREE PHASES, NOT TWO. Content out (p 0 -> 0.42), ground changes
 *     (0.40 -> 0.60), content in (0.56 -> 1). A black/white cross-fade passes
 *     through mid-grey, so it has to happen in a gap where no type is on
 *     screen — otherwise the type greys out behind it.
 *
 *  3. EXITS ARE NOT ENTRANCES REVERSED. Every exit here is ~0.45x the length
 *     of the entrance it hands to, and accelerates (`OUT`, a poly-5 ease-in)
 *     where the entrance decelerates. Symmetric boundaries read as a template.
 */

export type Boundary =
  /** change of SUBJECT: A shrinks away, B drops in over it */
  | { kind: "settle" }
  /** change of PLACE: both sides travel the same direction, cut-the-curve */
  | { kind: "slide"; dir: "left" | "right" | "up" | "down" }
  /**
   * the brand's own device: a front travelling the exhaust axis.
   * `drag` makes the front PULL the incoming scene in behind it, up the axis
   * from below, instead of uncovering it where it already sits.
   */
  | { kind: "wipe"; reverse?: boolean; drag?: boolean }
  /** change of OCCUPANT: A is dealt forward past the viewer, B rises from behind */
  | { kind: "push" }
  /**
   * the launch: everything leaves on the 45deg axis and the next thing arrives
   * on it. `solo` is the version with no ground front — same tone on both
   * sides, so nothing has to be hidden and the outgoing scene gets to fly the
   * whole way off instead of being fast-faded out from under a sweeping edge.
   */
  | { kind: "flick"; solo?: boolean }
  /** the film's single hard cut — legible only because a shape survives it */
  | { kind: "cut" };

export const boundaryDur = (b: Boundary): number => {
  switch (b.kind) {
    case "cut":
      return 0;
    case "flick":
      // the solo version is longer because its travel is the whole event: with
      // a ground front there is something else to watch, without one the flight
      // has to be legible on its own
      return b.solo ? 26 : 18;
    case "settle":
      return 20;
    case "slide":
      return 24;
    case "wipe":
      // a dragging wipe is longer: the front has to sweep AND the content has
      // to climb into place under it, and 26 frames rushes both
      return b.drag ? 34 : 26;
    case "push":
      return 26;
  }
};

/**
 * The wipe front's travel. Deliberately NOT the exponential every other move
 * in this film uses: a front that covers 80% of the frame in the first 20% of
 * its time is not a wipe, it is a flash. It accelerates in and settles out,
 * but it crosses the frame at something like a readable speed.
 */
const FRONT = Easing.bezier(0.42, 0, 0.24, 1);

/**
 * A wipe has to mask the CONTENT, not just the ground. Cross-fading the two
 * contents underneath a moving front is the bug that makes a wipe read as a
 * decorative band sliding over a dissolve.
 */
export const wipeMask = (f: number, reverse: boolean, side: "in" | "out") => {
  const pct = (side === "in" ? f : 1 - f) * 100;
  const deg = reverse ? 225 : 45;
  const stops =
    side === "in"
      ? `#000 0 ${pct}%, transparent ${pct}%`
      : `transparent 0 ${100 - pct}%, #000 ${100 - pct}%`;
  return `linear-gradient(${deg}deg, ${stops})`;
};

/** how far a dragged wipe hauls its incoming scene up the axis */
const DRAG = 560;

/**
 * The dragged content's own curve, and it is deliberately SLOWER off the mark
 * than `FRONT`. At p=0.5 the front is ~62% across and the content ~50%, so the
 * content is always behind the thing revealing it — which is what "the front is
 * pulling it" looks like. A spring here finished the climb by 60% of the
 * boundary and then sat waiting, which reads as arriving and then stopping.
 */
const DRAG_EASE = Easing.bezier(0.5, 0, 0.25, 1);

/** the window in which the ground is allowed to change */
const PLATE_IN = 0.4;
const PLATE_OUT = 0.6;
/** content has finished travelling by here */
const OUT_END = 0.42;

/**
 * When the incoming content starts arriving.
 *
 * The strict three-phase gap (out by 0.42, ground changes, in from 0.56) is
 * only needed when the GROUND changes across the boundary, because a
 * black/white cross-fade passes through mid-grey and would grey out any type
 * standing in front of it. This film changes ground exactly once, at the
 * flick, and even there a front carries it — so everywhere else the gap buys
 * nothing and costs five frames of empty frame, which on white reads as a
 * flash. The outgoing content's opacity is dead by p=0.34 either way; the
 * incoming simply picks it up there instead of waiting.
 */
const inStart = (b: Boundary) =>
  b.kind === "flick" ? (b.solo ? 0.4 : 0.52) : 0.34;

const outT = (p: number) =>
  interpolate(p, [0, OUT_END], [0, 1], { ...CLAMP, easing: Easing.poly(5) });
const inT = (p: number, b: Boundary) =>
  interpolate(p, [inStart(b), 1], [0, 1], { ...CLAMP, easing: EXPO_HARD });
/** t^2 fade — dies well before the travel finishes, which is what hides the seam */
const outFade = (p: number) => {
  const t = interpolate(p, [0, OUT_END * 0.8], [0, 1], CLAMP);
  return 1 - t * t;
};

const SLIDE_VEC = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
} as const;

/**
 * The transform the content layer wears while a boundary is running.
 * `p` is that boundary's progress; `side` says which end of it this scene is.
 */
export const boundaryStyle = (
  b: Boundary,
  p: number,
  side: "out" | "in",
): React.CSSProperties => {
  if (b.kind === "cut") {
    return side === "out" ? { opacity: p < 1 ? 1 : 0 } : { opacity: 1 };
  }

  if (side === "out") {
    const t = outT(p);
    const o = outFade(p);
    switch (b.kind) {
      case "settle":
        // shrinks toward its own centre — a change of subject, not of place
        return { scale: 1 - 0.16 * t, opacity: o };
      case "slide": {
        const v = SLIDE_VEC[b.dir];
        // only 10% of the frame: speed plus an early fade does the rest, and
        // nothing has to reach the edge
        return {
          translate: `${v.x * W * 0.1 * t}px ${v.y * H * 0.1 * t}px`,
          opacity: o,
        };
      }
      case "wipe": {
        // the front ERASES it. No fade: two contents cross-fading under a
        // moving band is what makes a wipe look like a decorative overlay on
        // a dissolve rather than a thing that took the frame with it.
        const f = FRONT(p);
        const m = wipeMask(f, Boolean(b.reverse), "out");
        return { maskImage: m, WebkitMaskImage: m } as React.CSSProperties;
      }
      case "push": {
        // dealt forward past the viewer. Blur is tied to scale — softening
        // without growing reads as a defect, softening AND growing reads as
        // something passing the camera.
        const s = 1 + 0.5 * t;
        return {
          scale: s,
          filter: `blur(${Math.min(11, (s - 1) * 30)}px)`,
          opacity: o,
        };
      }
      case "flick":
        // A travelling shot must LEAVE the way it arrived — up the axis, off
        // the frame. Stopping it and fading it out is the note this boundary
        // earned: the chips are visibly flying, so a dissolve reads as the film
        // giving up on the move rather than finishing it.
        //
        // The fade is the only thing that differs between the two variants. A
        // flick that also carries the ground has to clear its outgoing content
        // FAST, because that content is not masked and would otherwise sit on
        // top of the new ground the front has already laid down; a solo flick
        // has no such deadline and can let the travel finish.
        return {
          translate: `${AXIS.x * W * (b.solo ? 0.6 : 0.34) * t}px ${
            AXIS.y * W * (b.solo ? 0.6 : 0.34) * t
          }px`,
          opacity: outFade(p * (b.solo ? 0.72 : 1.25)),
        };
    }
  }

  const t = inT(p, b);
  switch (b.kind) {
    case "settle":
      // drops in from 1.24 and is overshoot-clamped: it lands, it does not bounce
      return { scale: 1.24 - 0.24 * t, opacity: interpolate(t, [0, 0.42], [0, 1], CLAMP) };
    case "slide": {
      const v = SLIDE_VEC[b.dir];
      // enters from the far side and continues in the SAME direction A left in
      return {
        translate: `${-v.x * W * 0.28 * (1 - t)}px ${-v.y * H * 0.28 * (1 - t)}px`,
        opacity: interpolate(t, [0, 0.3], [0, 1], CLAMP),
      };
    }
    case "wipe": {
      // revealed by the front, so it must be composed at local 0 and simply be
      // there — a plate that lands blank and then assembles itself is two
      // events where the boundary should have given one
      const f = FRONT(p);
      const m = wipeMask(f, Boolean(b.reverse), "in");
      if (!b.drag) {
        return { maskImage: m, WebkitMaskImage: m } as React.CSSProperties;
      }
      // Dragged in: the scene climbs the launch axis from below-left while the
      // front sweeps up-right over it. It LAGS the front on a settling curve
      // rather than matching it — content that arrives exactly with the front
      // reads as painted on, content that trails it reads as pulled.
      const climb = interpolate(p, [0, 1], [1, 0], { ...CLAMP, easing: DRAG_EASE });
      return {
        maskImage: m,
        WebkitMaskImage: m,
        translate: `${-AXIS.x * DRAG * climb}px ${-AXIS.y * DRAG * climb}px`,
      } as React.CSSProperties;
    }
    case "push": {
      // rises out of blur from behind, where the outgoing mark just was
      const s = 0.72 + 0.28 * t;
      return {
        scale: s,
        filter: `blur(${Math.min(11, (1 - s) * 34)}px)`,
        opacity: interpolate(t, [0, 0.35], [0, 1], CLAMP),
      };
    }
    case "flick":
      return {
        translate: `${-AXIS.x * W * 0.3 * (1 - t)}px ${-AXIS.y * W * 0.3 * (1 - t)}px`,
        opacity: interpolate(t, [0, 0.24], [0, 1], CLAMP),
      };
  }
};

// ---------------------------------------------------------------------------
// The ground under a boundary
// ---------------------------------------------------------------------------

/**
 * CSS resolves a 45deg gradient over `|W*sin45| + |H*cos45|`, so the wipe front
 * and anything drawn ON the front have to use that same number or they end up
 * on two different lines.
 */
export const SPAN = (W + H) / Math.SQRT2;

export const Ground: React.FC<{
  toneA: number;
  toneB: number;
  /** null when no boundary is running */
  boundary: Boundary | null;
  p: number;
  scale: number;
}> = ({ toneA, toneB, boundary, p, scale }) => {
  const wiping = boundary?.kind === "wipe";
  // a flick only carries a front when there is a new ground to carry; between
  // two ink scenes the band would be pure decoration
  const flicking = boundary?.kind === "flick" && toneA !== toneB;

  // a wipe or a flick CARRIES the new ground on its front; everything else
  // cross-fades in the gap between the two contents
  let tone = toneA;
  let frontF: number | null = null;

  if (boundary && !wiping && !flicking) {
    tone = interpolate(p, [PLATE_IN, PLATE_OUT], [toneA, toneB], {
      ...CLAMP,
      easing: Easing.inOut(Easing.quad),
    });
  } else if (wiping || flicking) {
    frontF = interpolate(p, [0, 1], [0, 1], { ...CLAMP, easing: FRONT });
  } else if (!boundary) {
    tone = toneA;
  }

  const rev = Boolean(wiping && boundary.reverse);
  // the incoming ground is masked to the swept side of the front — the SAME
  // mask the incoming content wears, or the two land on different lines
  const mask = frontF === null ? undefined : wipeMask(frontF, rev, "in");

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plane tone={tone} scale={scale} />
      {frontF !== null ? (
        <>
          <AbsoluteFill style={{ maskImage: mask, WebkitMaskImage: mask }}>
            <Plane tone={toneB} scale={scale} />
          </AbsoluteFill>
          <StreakFront f={frontF} reverse={Boolean(rev)} tone={toneB} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

const Plane: React.FC<{ tone: number; scale: number }> = ({ tone, scale }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ backgroundColor: PAPER }} />
    <AbsoluteFill style={{ backgroundColor: INK, opacity: tone }} />
    <AbsoluteFill style={{ scale, transformOrigin: "50% 50%" }}>
      <Lattice color={latticeInk} opacity={1 - tone} />
      <Lattice color={latticeSky} opacity={tone} />
    </AbsoluteFill>
    <Grain opacity={0.05 + tone * 0.05} />
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 78% at 50% 44%, rgba(0,0,0,0) 42%, rgba(0,0,0,${
          0.09 + tone * 0.28
        }) 100%)`,
      }}
    />
  </AbsoluteFill>
);

/**
 * The band riding the wipe front, made of the mark's own 45-degree slashes.
 *
 * Drawn in screen space and rotated onto the front rather than laid out in
 * (along, across) coordinates and projected back — invert that and the band
 * lands on a different line than the mask, which is a bug you can see but not
 * name.
 */
const SLASHES = Array.from({ length: 26 }, (_, i) => {
  // deterministic, and irregular on purpose — an evenly ruled band reads as a
  // gradient stop, not as something moving fast
  const r = random(`lf-slash-${i}`);
  const r2 = random(`lf-slash-b-${i}`);
  return { len: 40 + r * 150, lag: r2 * 90, o: 0.16 + r * 0.4 };
});

const StreakFront: React.FC<{ f: number; reverse: boolean; tone: number }> = ({
  f,
  reverse,
  tone,
}) => {
  const d = (f - 0.5) * SPAN * (reverse ? -1 : 1);
  const dir = reverse ? -1 : 1;
  const ink = tone > 0.5 ? "#fafafa" : "#0a0a0a";
  const fade = interpolate(f, [0, 0.12, 0.88, 1], [0, 1, 1, 0], CLAMP);
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        opacity: fade,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: SPAN * 1.25,
          height: 300,
          translate: `${AXIS.x * d * dir}px ${AXIS.y * d * dir}px`,
          rotate: "45deg",
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
        }}
      >
        {SLASHES.map((s, i) => (
          <div
            key={i}
            style={{
              width: 7,
              // trailing the front, so the band reads as exhaust rather than
              // as a ruled line: each slash is behind it by its own amount
              height: s.len,
              marginTop: s.lag,
              background: ink,
              opacity: s.o,
              borderRadius: 4,
            }}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
