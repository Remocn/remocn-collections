import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  spring,
  useVideoConfig,
} from "remotion";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";

import { FADE } from "./motion";
import { AXIS_DEG, CLAMP, INK, PAPER } from "./theme";

/**
 * ===========================================================================
 * Boundaries
 * ===========================================================================
 *
 * Three mechanisms: a WIPE that bookends the film, and the two members of the
 * house slide family that carry everything between them.
 *
 * An earlier cut had five, including a two-frame `invertCut` — a hard cut
 * through a photographic negative, which on #fff/#0a0a0a produces the LaunchFast
 * mark at frame size. On paper it was the best idea in the film. Watched, it did
 * not read as a cut at all: it read as the scene switching with no transition,
 * twice, in a film whose every other boundary travels. It is gone, and this note
 * stays because the lesson generalises — a boundary that has to be explained
 * before it can be seen is not a boundary, it is a caption.
 *
 * What replaced it is not less varied, it is varied along a different axis:
 * DIRECTION rather than mechanism. Five slides that go settle / down / left / up
 * / right are five distinguishable events. Five identical rises would be exactly
 * the metronome this film spends so much effort avoiding elsewhere.
 *
 * NOTHING HERE IS A COVER. A cover — a full-frame plate that fades up over the
 * outgoing scene, holds, and fades off — spends roughly a third of its length
 * with a fully legible headline sitting under a fully opaque texture. The frame
 * is never clean, the type is never readable, and the boundary reads as two
 * images fighting rather than one becoming the other. In a wipe exactly one
 * scene is drawn at any given pixel; in a slide the two plates are sequential
 * and never overlap at all.
 *
 * TAIL GUARD: a `TransitionSeries` entering presentation stays mounted at
 * `presentationProgress === 1` for the whole remainder of the scene. Anything
 * decorative must therefore be gated on `p < 1`, or it sits on top of the next
 * 100 frames of film.
 */

/** CSS gradient angles: 0deg points up, 90deg right. Screen y grows downward. */
const angleVector = (deg: number): [number, number] => {
  const r = (deg * Math.PI) / 180;
  return [Math.sin(r), -Math.cos(r)];
};

/**
 * Mask for the side of the front that should be showing. `behind` is the
 * incoming scene — visible where the front has already passed. Both scenes are
 * masked with the same gradient geometry from opposite sides, so the seam is
 * shared rather than crossfaded.
 */
const wipeMask = (
  angle: number,
  front: number,
  soft: number,
  behind: boolean,
): string => {
  const a = ((front - soft) * 100).toFixed(2);
  const b = ((front + soft) * 100).toFixed(2);
  return behind
    ? `linear-gradient(${angle}deg, #000 0%, #000 ${a}%, transparent ${b}%, transparent 100%)`
    : `linear-gradient(${angle}deg, transparent 0%, transparent ${a}%, #000 ${b}%, #000 100%)`;
};

// ---------------------------------------------------------------------------
// 1. streakWipe — the mark's own streaks as the leading edge
// ---------------------------------------------------------------------------

const BAND = 0.15;
const STREAKS = 96;

type StreakWipeProps = { angle: number; color: string };

/**
 * The signature boundary. The front travels along the mark's 45-degree axis and
 * the band riding it is made of the mark's own speed streaks — the same
 * rounded 45-degree slashes that trail the rocket in the logo, at the same angle,
 * scattered along the edge and igniting as it arrives.
 *
 * The streaks are drawn ONLY by the entering side. Drawing them on both would
 * double their density, and the entering presentation is the topmost layer.
 */
const StreakWipe: React.FC<TransitionPresentationComponentProps<StreakWipeProps>> = ({
  children,
  presentationProgress,
  presentationDirection,
  passedProps,
}) => {
  const entering = presentationDirection === "entering";
  const p = presentationProgress;
  const { angle, color } = passedProps;

  /**
   * The front crosses the whole frame plus a band of run-up at each end, so it
   * is already at speed when it reaches frame and still at speed when it
   * leaves. Starting and stopping inside the visible area is exactly what makes
   * a wipe look mechanical.
   */
  const front = interpolate(p, [0, 1], [-BAND, 1 + BAND], {
    ...CLAMP,
    easing: Easing.bezier(0.5, 0, 0.32, 1),
  });

  const [dx, dy] = angleVector(angle);
  const mask = wipeMask(angle, front, 0.03, entering);

  /**
   * The streaks are scattered in SCREEN space and then projected onto the
   * gradient axis, rather than being placed in (along, across) coordinates and
   * projected back. Going the other way is the obvious construction and it is
   * wrong: CSS's gradient line is centred on the box and its length is
   * |W·sinθ| + |H·cosθ|, not the box diagonal, so a hand-rolled inverse
   * projection puts the marks on a different line from the one the mask is
   * actually cutting. Scattering first and projecting with the same formula
   * CSS uses guarantees the band rides exactly on the seam.
   */
  const marks: React.ReactNode[] = [];
  if (entering && p > 0 && p < 1) {
    const W = 1920;
    const H = 1080;
    const axisLen = Math.abs(W * dx) + Math.abs(H * dy);
    for (let i = 0; i < STREAKS; i++) {
      const px = random(`sw-x-${i}`) * W;
      const py = random(`sw-y-${i}`) * H;
      const k = random(`sw-k-${i}`);

      const proj = ((px - W / 2) * dx + (py - H / 2) * dy) / axisLen + 0.5;
      const signed = (proj - front) / BAND;
      if (Math.abs(signed) >= 1) continue;

      // ignite fast, die slow: the trailing side of the band carries the weight,
      // which is what makes the edge read as travelling rather than as merely
      // present. Symmetric falloff looks like a glowing stripe, not a front.
      const ahead = signed > 0;
      const near = 1 - Math.abs(signed);
      const lit = ahead ? Math.pow(near, 0.5) : Math.pow(near, 2);

      marks.push(
        <div
          key={i}
          style={{
            position: "absolute",
            left: px,
            top: py,
            width: 60 + k * 130,
            height: 4 + k * 5,
            borderRadius: 99,
            background: color,
            opacity: lit * (0.3 + k * 0.45),
            // -45deg lays each streak along the mark's own exhaust axis
            transform: `translate(-50%, -50%) rotate(-45deg) scaleX(${0.35 + lit})`,
          }}
        />,
      );
    }
  }

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ maskImage: mask, WebkitMaskImage: mask }}>
        {children}
      </AbsoluteFill>
      {entering && p < 1 ? (
        <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
          {marks}
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export const streakWipe = (
  opts: { angle?: number; color?: string } = {},
): TransitionPresentation<StreakWipeProps> => ({
  component: StreakWipe,
  props: { angle: opts.angle ?? AXIS_DEG, color: opts.color ?? INK },
});

// ---------------------------------------------------------------------------
// The plate / content split
// ---------------------------------------------------------------------------

/**
 * THE BACKGROUND DOES NOT MOVE. THE CONTENT DOES.
 *
 * The first version of these slides translated the whole `AbsoluteFill`, plate
 * included, which is what a `TransitionPresentation` naturally does because it
 * receives the scene as one opaque `children`. On four of the five boundaries
 * both stages are white paper and nobody could tell. On the two that touch the
 * black week scene, a 100%-contrast black/white edge travelled across the frame,
 * crossing a dotted field on the way — a hard seam sweeping over fine texture,
 * which is exactly the "torn" reading it deserves.
 *
 * So the plate is now still and CROSS-FADES, and only the content travels.
 *
 * A presentation cannot reach inside its own `children` to separate the two, so
 * the split is handed DOWN by context: the presentation renders no transform at
 * all and instead publishes a `Boundary`, which `Paper` and `Dark` in stage.tsx
 * apply — the transform to their content layer, the opacity to their plate.
 *
 * THE THREE PHASES, and why it is three rather than two:
 *
 *     0 ─────────── 0.42 ────── 0.56 ─────────────── 1
 *        content out    plate       content in
 *        shove + fade   crossfade   spring + fade
 *
 * "Fade the plate faster than the content moves" is the right instinct but is
 * not sufficient on its own, because a black→white cross-fade passes through
 * mid-grey. Any content on screen during that window loses contrast — white type
 * greying out, black type greying in — and grey-on-grey for two frames looks
 * worse than the seam it replaced. So the plate changes in a gap where NO
 * CONTENT IS ON SCREEN AT ALL: roughly four frames of plate against ten of
 * content travel, with the outgoing content fully gone before the crossfade
 * starts and the incoming content not arriving until it has finished.
 *
 * The empty middle is also the boundary's breath, and it is the only place in
 * this film where the frame is deliberately bare.
 *
 * STACKING: `TransitionSeries` draws the entering scene ON TOP of the exiting
 * one. So it is the ENTERING plate that fades 0→1; the exiting plate holds at 1
 * underneath it the whole time and is simply covered when the crossfade
 * completes. Fading the exiting plate out instead would punch a hole to whatever
 * is behind the series.
 */
export type Boundary = {
  /** applied to the content layer only — never to the plate */
  contentTransform: string | undefined;
  contentOpacity: number;
  /** the stage's own opacity. Only the entering side ever moves it. */
  plateOpacity: number;
};

const IDENTITY: Boundary = {
  contentTransform: undefined,
  contentOpacity: 1,
  plateOpacity: 1,
};

const BoundaryContext = React.createContext<Boundary>(IDENTITY);

/** read by `Paper` / `Dark`; identity outside a boundary, so scenes are safe alone */
export const useBoundary = (): Boundary => React.useContext(BoundaryContext);

/**
 * BOUNDARIES COMPOSE. THEY MUST NOT OVERRIDE.
 *
 * `TransitionSeries` NESTS its presentations around any scene that is both
 * entering and exiting — and it puts the *exiting* one on the outside:
 *
 *     <NextPresentation direction="exiting">      <- into the NEXT scene
 *       <PrevPresentation direction="entering">   <- from the PREVIOUS scene
 *         <TheScene />
 *
 * So a naive `<Provider value={mine}>` from the inner presentation silently
 * wins, and the inner one is the *entering* transition, which for the whole
 * back half of a scene's life is parked at `presentationProgress === 1`. The
 * result is that every scene's EXIT does nothing at all: the outgoing content
 * never shoves and never fades, because a finished entrance is overwriting it
 * with its own identity values one frame at a time.
 *
 * That is the context-shaped version of the tail-guard note above, and it is
 * much harder to see, because both boundaries look correct in isolation and the
 * bug only appears where two of them overlap on one scene.
 *
 * Merging fixes it and is safe in both directions: an entrance at p=1 and an
 * exit at p=0 are both exactly identity, so the composition is always the one
 * boundary that is actually running.
 */
const merge = (outer: Boundary, mine: Boundary): Boundary => ({
  contentTransform:
    [outer.contentTransform, mine.contentTransform].filter(Boolean).join(" ") ||
    undefined,
  contentOpacity: outer.contentOpacity * mine.contentOpacity,
  plateOpacity: outer.plateOpacity * mine.plateOpacity,
});

const OUT_END = 0.42;
const PLATE_START = 0.4;
const PLATE_END = 0.56;
const IN_START = 0.56;

// ---------------------------------------------------------------------------
// 2. slideRise — the house slide/rise grammar
// ---------------------------------------------------------------------------

type SlideFrom = "top" | "bottom" | "left" | "right";
type SlideProps = { from: SlideFrom; frames: number };

/**
 * The remocn slide/rise grammar, at the tuned values this repo has settled on.
 *
 * SEQUENTIAL — A leaves, then B arrives, and they are never on screen together:
 *
 *   A  shoved 10% on a pow-5 curve, opacity falling on t². pow-5 means A barely
 *      moves for most of that window and then goes; the shove is a departure,
 *      not a slide.
 *   B  springs in from 22% on damping 60 / stiffness 300 / mass 0.5 —
 *      OVERSHOOT-CLAMPED, so it settles hard with no bounce. Content that
 *      bounces reads as rubber, and the point of this entrance is that the thing
 *      arriving has mass.
 *
 * 22% rather than the 28% this grammar uses for whole panels: the travelling
 * object here is a headline and a diagram, not a 1920-wide sheet, and a small
 * object thrown a panel's distance reads as flighty rather than heavy.
 *
 * `from` is where the INCOMING content comes from, and the outgoing content is
 * shoved the same way it travels, so the pair reads as one directional event
 * rather than as two unrelated moves. Varying `from` is how this grammar stays
 * fresh across five boundaries — five identical rises would be exactly the
 * metronome the film spends so much effort avoiding elsewhere.
 *
 * `frames` is the transition's own `durationInFrames`, passed in because a
 * spring needs real frames and a presentation only receives normalised
 * progress. IT MUST MATCH the `linearTiming` beside it.
 *
 * CONSEQUENCE FOR SCENES: incoming content is off-frame until p=0.56, so a scene
 * entered this way is invisible for roughly the first half of its boundary. Its
 * content must either be static structure — fine, the plate simply reveals it —
 * or start at about that frame. Content timed from local 0 plays its entrance
 * where nobody can see it.
 */
const SlideRise: React.FC<TransitionPresentationComponentProps<SlideProps>> = ({
  children,
  presentationProgress,
  presentationDirection,
  passedProps,
}) => {
  const entering = presentationDirection === "entering";
  const { fps } = useVideoConfig();
  const outer = useBoundary();
  const p = presentationProgress;
  const { from, frames } = passedProps;

  const horizontal = from === "left" || from === "right";
  /** +1 when the incoming arrives from the positive side (bottom / right) */
  const sign = from === "bottom" || from === "right" ? 1 : -1;
  const put = (d: number): string =>
    horizontal ? `translateX(${d}%)` : `translateY(${d}%)`;

  let boundary: Boundary;

  if (entering) {
    // clamped: `spring` overshoots past 1 by design and this entrance must not
    const s = Math.min(
      1,
      spring({
        frame: (p - IN_START) * frames,
        fps,
        config: { damping: 60, stiffness: 300, mass: 0.5 },
      }),
    );
    boundary = {
      contentTransform: put(sign * (1 - s) * 22),
      // a SHORT opacity ramp, deliberately much shorter than the travel — a long
      // fade here is what makes a slide read as a hole rather than as an arrival
      contentOpacity: interpolate(p, [IN_START, IN_START + 0.1], [0, 1], {
        ...CLAMP,
        easing: FADE,
      }),
      plateOpacity: interpolate(p, [PLATE_START, PLATE_END], [0, 1], {
        ...CLAMP,
        easing: Easing.inOut(Easing.quad),
      }),
    };
  } else {
    const t = interpolate(p, [0, OUT_END], [0, 1], CLAMP);
    boundary = {
      // shoved AWAY from where the incoming will come from, i.e. along the same
      // direction of travel
      contentTransform: put(-sign * Math.pow(t, 5) * 10),
      contentOpacity: 1 - t * t,
      plateOpacity: 1,
    };
  }

  return (
    <BoundaryContext.Provider value={merge(outer, boundary)}>
      <AbsoluteFill>{children}</AbsoluteFill>
    </BoundaryContext.Provider>
  );
};

export const slideRise = (opts: {
  from?: SlideFrom;
  /** must equal the `linearTiming` duration beside it */
  frames: number;
}): TransitionPresentation<SlideProps> => ({
  component: SlideRise,
  props: { from: opts.from ?? "bottom", frames: opts.frames },
});

// ---------------------------------------------------------------------------
// 3. settleSwap — the same grammar, on scale instead of position
// ---------------------------------------------------------------------------

type SettleProps = { frames: number };

/**
 * The third member of the house slide family, and the reason the film can use
 * this grammar on five boundaries without it turning into one repeated move.
 *
 * Same three phases, but the content's axis is DEPTH rather than the picture
 * plane: A shrinks away to 0.84 on a pow-5, and B drops in from 1.24 on a
 * spring. So it reads as a change of subject rather than a change of place,
 * which is what a boundary between two beats of one argument should read as —
 * and it leaves the lateral slides free to mean an actual change of place.
 */
const SettleSwap: React.FC<TransitionPresentationComponentProps<SettleProps>> = ({
  children,
  presentationProgress,
  presentationDirection,
  passedProps,
}) => {
  const entering = presentationDirection === "entering";
  const { fps } = useVideoConfig();
  const outer = useBoundary();
  const p = presentationProgress;
  const { frames } = passedProps;

  let boundary: Boundary;

  if (entering) {
    const s = Math.min(
      1,
      spring({
        frame: (p - IN_START) * frames,
        fps,
        config: { damping: 30, stiffness: 320, mass: 1 },
      }),
    );
    boundary = {
      contentTransform: `scale(${1 + (1 - s) * 0.24})`,
      contentOpacity: interpolate(p, [IN_START, IN_START + 0.12], [0, 1], {
        ...CLAMP,
        easing: FADE,
      }),
      plateOpacity: interpolate(p, [PLATE_START, PLATE_END], [0, 1], {
        ...CLAMP,
        easing: Easing.inOut(Easing.quad),
      }),
    };
  } else {
    const t = interpolate(p, [0, OUT_END], [0, 1], CLAMP);
    boundary = {
      contentTransform: `scale(${1 - Math.pow(t, 5) * 0.16})`,
      contentOpacity: 1 - t * t,
      plateOpacity: 1,
    };
  }

  return (
    <BoundaryContext.Provider value={merge(outer, boundary)}>
      <AbsoluteFill>{children}</AbsoluteFill>
    </BoundaryContext.Provider>
  );
};

export const settleSwap = (opts: {
  /** must equal the `linearTiming` duration beside it */
  frames: number;
}): TransitionPresentation<SettleProps> => ({
  component: SettleSwap,
  props: { frames: opts.frames },
});

/** re-exported so scenes can paint their own plate to match a boundary */
export const PLATE = { PAPER, INK };
