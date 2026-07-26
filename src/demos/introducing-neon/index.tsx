import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  useCurrentFrame,
} from "remotion";
import {
  TransitionSeries,
  linearTiming,
} from "@remotion/transitions";

import {
  SANS,
  MONO,
  CLAMP,
  GREEN,
  GREEN_MARK,
  TEAL,
  BLACK,
  CTA_BG,
  INK_10,
  INK_20,
  GRAY_40,
  GRAY_50,
  GRAY_80,
  PURE_WHITE,
  MINT,
  MINT_INK,
  MINT_MUTED,
  HERO,
  DISPLAY,
  H2,
  BODY,
  BODY_SM,
  CAPTION,
  LH_DENSE,
  LH_NONE,
  TIGHTER,
  TIGHT,
  INDENT,
  BTN_H,
  BTN_PX,
} from "./theme";
import {
  EXPO,
  FADE,
  SETTLE,
  camera,
  fadeIn,
  springAt,
  stagger,
  travel,
  countUp,
} from "./motion";
import { DotGrid, IconMatrix, GLYPH, ICON } from "./dot-matrix";
import { NeonLockup, DatabricksMark, MARK_DOTS } from "./logo";
import { loadCurve, autoscaleEnvelope, drawn } from "./spectrum";
import { NeonAurora } from "./aurora";
import { Plane, Tilt, TiltSheen } from "./tilt";
import {
  PrimitivesScene,
  PRIMITIVES_DURATION,
} from "./primitives";
import { dotWipe, auroraSweep, lift } from "./transitions";

/**
 * ===========================================================================
 * Introducing Neon
 * ===========================================================================
 *
 * Brand: every colour, size, tracking value and line of copy in this cut came
 * off neon.com on 2026-07-26 — the palette and type scale from its compiled
 * stylesheet, the logo from the inline SVG in its header, the copy verbatim
 * from the homepage. See theme.ts and logo.tsx for the provenance notes.
 *
 * Motion: the grammar lives in motion.ts. The two devices this cut is built
 * from are Neon's own — the quantised dot lattice their icons are drawn on
 * (dot-matrix.tsx) and the glowing bar field their hero runs (spectrum.tsx) —
 * and both transitions are made out of those devices rather than borrowed from
 * the registry.
 *
 * Rhythm: the dwells below are deliberately non-repeating, and the cut changes
 * transition type four times and takes one hard cut with no transition at all
 * (primitives → command). Each scene ends on a hold where only the camera is
 * still moving.
 */

const PAD = 78; // the site's own left gutter, carried across to a 1280 stage

// --- scene dwells ----------------------------------------------------------
const S_HERO = 118; // the field builds; no type at all
const S_LOCKUP = 92; // the mark lands
const S_HEAD = 146; // the headline
const S_PRIM = PRIMITIVES_DURATION + 16; // five slots plus a tail hold // five primitives
const S_CMD = 150; // one command
const S_SCALE = 200; // autoscaling — the light stage, and the one reveal shot
const S_BRANCH = 158; // branching
const S_STAT = 104; // one number
const S_OUTRO = 152;
const S_SIGNOFF = 104; // the post-credits mark

// --- transition lengths ----------------------------------------------------
const T_BARS = 24;
const T_LIFT = 20;
const T_DOTS = 30;
const T_LIFT_S = 18;
const T_DOTS_S = 28;
const T_SIGNOFF = 26; // the calmest boundary in the film, and the last

/**
 * Absolute start frame of each scene, derived from the dwells and the boundary
 * lengths above. The hero field is ONE field running on ONE clock for the whole
 * film: every scene that shows it passes its own start as `timeOffset`, so the
 * bars carry across the cuts instead of restarting. It is the cheapest possible
 * continuity device and it is the difference between one take and ten slides.
 */
const START_HERO = 0;
const START_LOCKUP = START_HERO + S_HERO - T_BARS;
const START_HEAD = START_LOCKUP + S_LOCKUP - T_LIFT;
const START_PRIM = START_HEAD + S_HEAD - T_DOTS;
const START_CMD = START_PRIM + S_PRIM; // hard cut
const START_SCALE = START_CMD + S_CMD - T_DOTS;
const START_BRANCH = START_SCALE + S_SCALE - T_BARS;
const START_STAT = START_BRANCH + S_BRANCH - T_LIFT_S;
const START_OUTRO = START_STAT + S_STAT - T_DOTS_S;

export const INTRODUCING_NEON_DURATION =
  S_HERO +
  S_LOCKUP +
  S_HEAD +
  S_PRIM +
  S_CMD +
  S_SCALE +
  S_BRANCH +
  S_STAT +
  S_OUTRO +
  S_SIGNOFF -
  // primitives → command is a hard cut and costs nothing
  (T_BARS + T_LIFT + T_DOTS + T_DOTS + T_BARS + T_LIFT_S + T_DOTS_S + T_SIGNOFF);

// ---------------------------------------------------------------------------
// Stage furniture
// ---------------------------------------------------------------------------

/**
 * neon.com lays a fixed noise plate over its dark sections (`bg-noise.jpg`, and
 * `noise-background.svg` which is just an feTurbulence at 10%). Static, not
 * animated — a moving grain would crawl on video.
 */
const NOISE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E")`;

const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.05 }) => (
  <AbsoluteFill
    style={{
      backgroundImage: NOISE,
      backgroundSize: "180px 180px",
      opacity,
      mixBlendMode: "overlay",
      pointerEvents: "none",
    }}
  />
);

/** the camera layer — every scene rides one, so a held beat still breathes */
const Cam: React.FC<{
  local: number;
  dwell: number;
  depth?: 0 | 1 | 2;
  amount?: number;
  children: React.ReactNode;
}> = ({ local, dwell, depth = 0, amount = 0.034, children }) => (
  /**
   * THE CAMERA ONLY EVER TOUCHES BACKGROUNDS. It is never allowed to wrap type.
   *
   * A slow scale over text is the classic Remotion jitter: a glyph raster can
   * only land on a whole device pixel, so once the push drops under ~0.5px per
   * frame the letters hold still for several frames and then snap a full pixel
   * at once. Geometry beside them keeps gliding, and that contrast is what the
   * eye catches. See TEXT-JITTER.md at the repo root for the measurements.
   *
   * Two mitigations were tried here and both are documented in that file as
   * REJECTED, so both are now gone:
   *   - `rotate(0.05deg)` — defeats the coherent row snap but replaces it with
   *     an incoherent sub-pixel wave, and is worse once the layer is promoted.
   *   - per-glyph `will-change` — measurably worse than the artifact itself
   *     (promoted text layers shimmer even at complete rest).
   *
   * `will-change: transform` on THIS wrapper is the one treatment the file
   * endorses, because the wrapper is a background: promoting it lets the
   * compositor move a rasterised texture instead of redrawing the field.
   *
   * The parallax the content layer used to add is not missed. A background
   * that pushes while the type sits perfectly still reads as depth anyway —
   * that is what a locked-off camera on a moving plate looks like.
   */
  <AbsoluteFill
    style={{
      transform: `scale(${camera(local, dwell, depth, amount)})`,
      willChange: "transform",
    }}
  >
    {children}
  </AbsoluteFill>
);

// ---------------------------------------------------------------------------
// Type
// ---------------------------------------------------------------------------

/**
 * Maps a travel distance onto the axis a scene has chosen. `none` is a real
 * option and is used where the subject should arrive by scale or by drawing
 * rather than by sliding at all — a frame in which nothing translates is a
 * change of register, not a missing animation.
 */
const wordTransform = (
  axis: "up" | "down" | "left" | "right" | "none",
  d: number,
): string => {
  switch (axis) {
    case "down":
      return `translateY(${-d}px)`;
    case "left":
      return `translateX(${d}px)`;
    case "right":
      return `translateX(${-d}px)`;
    case "none":
      return "none";
    default:
      return `translateY(${d}px)`;
  }
};

type WordsProps = {
  text: string;
  at: number;
  local: number;
  size: number;
  color: string;
  weight?: number;
  /** px the words travel from, along `axis` */
  rise?: number;
  /**
   * Which way the words come from. Every element in the first cut entered on
   * +Y — every headline, every caption, every list item, in every scene. Each
   * shot was fine on its own and the film still read as one slide replacing
   * another, because the only thing that ever happened was "text rises". The
   * axis is now a per-scene decision.
   */
  axis?: "up" | "down" | "left" | "right" | "none";
  /** stagger base, frames */
  base?: number;
  power?: number;
  /** transform length; opacity always runs much shorter */
  travelFrames?: number;
  lineHeight?: number;
  tracking?: string;
  seed?: string;
  /** index offset so a second line continues the first line's stagger */
  offset?: number;
  style?: React.CSSProperties;
};

/**
 * A line of type that arrives word by word.
 *
 * The two properties are deliberately divorced: `translateY` runs ~26 frames on
 * the expo curve, opacity runs 8 on a quad. Same word, two clocks. The stagger
 * compresses (i^0.8) and carries a seeded sub-frame jitter, so the line lands
 * instead of ticking.
 */
const Words: React.FC<WordsProps> = ({
  text,
  at,
  local,
  size,
  color,
  weight = 400,
  rise = 22,
  axis = "up",
  base = 3.4,
  power = 0.8,
  travelFrames = 26,
  lineHeight = LH_DENSE,
  tracking = TIGHTER,
  seed = "w",
  offset = 0,
  style,
}) => {
  /**
   * The travel window is CLIPPED shorter than the fade window.
   *
   * TEXT-JITTER.md: while type is moving it has to stay faster than ~0.5px per
   * frame, or the eased tail parks it in the sub-pixel zone and it clicks a
   * whole pixel every few frames. Every entrance curve here is an expo-out,
   * which is chosen precisely for its long decelerating tail — and that tail
   * IS the artifact.
   *
   * So position lands early while it is still moving fast, and opacity keeps
   * the full curve. The entrance reads the same, because the part removed is
   * the part the eye never registered as movement, only as ticking. The
   * window is derived from the distance so a 30px rise gets ~13 frames and a
   * 12px nudge gets the floor of 8 — roughly 2px/frame either way.
   */
  const travelPx = rise;
  const travelWindow = Math.min(
    travelFrames,
    Math.max(8, Math.round(rise * 0.45)),
  );

  return (
  <span
    style={{
      fontFamily: SANS,
      fontSize: size,
      fontWeight: weight,
      color,
      lineHeight,
      letterSpacing: tracking,
      /**
       * Horizontal entrances travel as ONE MASS, not per word.
       *
       * Per-word X travel makes neighbouring words slide through each other
       * while the stagger is running — "Cloud primitives for" spent six frames
       * reading "Cloud primitivesfor". On Y the words pass over each other's
       * empty space and nothing collides; on X they share the line box. So the
       * horizontal axes move the run and let the stagger live purely in
       * opacity, which is also the more expensive read: a line arriving as a
       * mass beats a per-word cascade.
       */
      display: axis === "left" || axis === "right" ? "inline-block" : undefined,
      transform:
        axis === "left" || axis === "right"
          ? wordTransform(axis, travel(local, at, travelPx, travelWindow))
          : undefined,
      ...style,
    }}
  >
    {text.split(" ").map((word, i) => {
      const d = at + stagger(i + offset, base, power, 1.2, seed);
      return (
        <span
          key={`${word}-${i}`}
          style={{
            display: "inline-block",
            // `text-indent` INHERITS, and an inline-block is a block container,
            // so TwoTone's 72px first-line indent would otherwise be re-applied
            // in front of every single word.
            textIndent: 0,
            // The word gap is a margin, NOT a space character inside the box.
            // A trailing space inside a `white-space: pre` inline-block does not
            // collapse with the inter-element whitespace around it, so each gap
            // renders two-to-three spaces wide and the line reads as justified.
            marginRight: "0.25em",
            opacity: fadeIn(local, d, 8),
            transform:
              axis === "left" || axis === "right"
                ? undefined
                : wordTransform(axis, travel(local, d, travelPx, travelWindow)),
            // NO will-change here. TEXT-JITTER.md measured promoted per-word
            // spans at 0.40 sustained jerk versus 0.00 for plain ones — the
            // "fix" is four times worse than the thing it fixes.
          }}
        >
          {word}
        </span>
      );
    })}
  </span>
  );
};

/**
 * Neon's single most recognisable typographic move: one paragraph in which the
 * lead sentence is full contrast and the continuation drops to a gray, with the
 * site's 96px first-line indent. Reproduced here at the same ratio.
 *
 * The lead and the continuation are given different rise distances and stagger
 * bases so the sentence doesn't arrive as one uniform block of words.
 */
const TwoTone: React.FC<{
  lead: string;
  rest: string;
  at: number;
  local: number;
  /** the scene's entrance axis; forwarded to both halves */
  axis?: "up" | "down" | "left" | "right" | "none";
  size?: number;
  leadColor?: string;
  restColor?: string;
  indent?: number;
  width?: number;
  seed?: string;
  style?: React.CSSProperties;
}> = ({
  lead,
  rest,
  at,
  local,
  axis = "up",
  size = H2,
  leadColor = PURE_WHITE,
  restColor = GRAY_50,
  indent = INDENT,
  width = 880,
  seed = "tt",
  style,
}) => {
  const leadWords = lead.split(" ").length;
  return (
    <div
      style={{
        width,
        textIndent: indent,
        fontFamily: SANS,
        fontSize: size,
        fontWeight: 400,
        lineHeight: LH_DENSE,
        letterSpacing: TIGHTER,
        ...style,
      }}
    >
      <Words
        text={lead}
        at={at}
        local={local}
        size={size}
        color={leadColor}
        rise={26}
        axis={axis}
        base={3.6}
        travelFrames={28}
        seed={`${seed}-lead`}
      />
      <Words
        text={rest}
        at={at + 7}
        local={local}
        size={size}
        color={restColor}
        rise={16}
        axis={axis}
        base={2.4}
        travelFrames={22}
        seed={`${seed}-rest`}
        offset={leadWords}
      />
    </div>
  );
};

/** neon.com's buttons: `rounded-full`, h-11 px-7, medium, -0.02em */
const Pill: React.FC<{
  label: string;
  at: number;
  local: number;
  primary?: boolean;
  index?: number;
}> = ({ label, at, local, primary = true, index = 0 }) => {
  const d = at + index * 5;
  const o = fadeIn(local, d, 9);
  /**
   * Both position curves are CLIPPED, for the reason in TEXT-JITTER.md: the
   * label inside this pill is text, and a spring tail parks it in the
   * sub-pixel zone for ~28 frames. Measured on the headline hold, that tail
   * was the entire residual — a decay from 0.85 jerk down to 0.001 spread
   * across frames 235-263, long after the pill looks settled.
   *
   * 14px over 10 frames and a 6% scale over 16 both stay above ~0.5px/frame
   * for their whole run. Opacity keeps the long curve, so the arrival still
   * reads soft.
   */
  const y = travel(local, d, 14, 10);
  const s = interpolate(local, [d, d + 16], [0.94, 1], {
    ...CLAMP,
    easing: SETTLE,
  });
  return (
    <div
      style={{
        height: BTN_H,
        padding: `0 ${BTN_PX}px`,
        borderRadius: 999,
        display: "flex",
        alignItems: "center",
        fontFamily: SANS,
        fontSize: BODY_SM,
        fontWeight: 500,
        letterSpacing: TIGHT,
        background: primary ? PURE_WHITE : "rgba(255,255,255,0.02)",
        color: primary ? "#000000" : PURE_WHITE,
        border: primary ? "none" : `1px solid ${GRAY_40}`,
        opacity: o,
        transform: `translateY(${y}px) scale(${s})`,
      }}
    >
      {label}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 1 — the field
// ---------------------------------------------------------------------------

/**
 * No type. The hero field builds outward from the centre on a compressing
 * radial stagger, each bar on its own spring damping, then the middle of the
 * stand compresses inward and throws one white spike — which the next scene's
 * mark cuts straight into.
 */
const HeroScene: React.FC = () => {
  const local = useCurrentFrame();

  /**
   * The field comes into being rather than fading up.
   *
   * Density is the share of bar blocks alive at once, so ramping it from
   * almost nothing populates the frame block by block on the shader's own
   * desynced clocks — the frame fills with events, not with opacity. Intensity
   * and blur run on their own separate ramps, which is the same rule the type
   * obeys: no two properties of one element share a curve or a length.
   */
  const density = interpolate(local, [0, 22, 62], [0.015, 0.09, 0.26], {
    ...CLAMP,
    easing: EXPO,
  });
  const intensity = interpolate(local, [0, 34, 74, 118], [0.35, 2.1, 2.1, 1.15], {
    ...CLAMP,
    easing: FADE,
  });
  // the near layer pulls into focus as the field arrives, then softens again
  // behind the mark
  const blur = interpolate(local, [4, 46, 78, 108], [1, 0.28, 0.28, 0.95], {
    ...CLAMP,
    easing: EXPO,
  });
  // the hot white flare is held back until the field is established, so the
  // brightest event in the shot lands on a beat instead of at random
  const whiteFlare = interpolate(local, [40, 62, 92], [0, 0.9, 0.35], CLAMP);
  const glare = interpolate(local, [0, 50], [0.05, 0.32], { ...CLAMP, easing: FADE });

  // the mark takes the frame as the field gives it up
  const markAt = 76;
  const markScale = interpolate(local, [markAt, markAt + 34], [0.86, 1], {
    ...CLAMP,
    easing: SETTLE,
  });

  return (
    <AbsoluteFill style={{ background: BLACK }}>
      <Cam local={local} dwell={S_HERO} depth={0} amount={0.06}>
        <NeonAurora
          speed={0.7}
          density={density}
          intensity={intensity}
          blur={blur}
          glare={glare}
          flare={0.8}
          whiteFlare={whiteFlare}
          thickness={0.18}
          timeOffset={6}
        />
      </Cam>

      {/* the field is darkened under the mark so the lattice has ground */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(40% 46% at 50% 50%, rgba(12,13,13,0.82) 0%, rgba(12,13,13,0.34) 52%, transparent 76%)",
          opacity: interpolate(local, [markAt - 12, markAt + 20], [0, 1], {
            ...CLAMP,
            easing: FADE,
          }),
        }}
      />

      {/* The mark assembles out of the lattice. Because MARK_DOTS was
          rasterised from MARK_PATH itself, the next cut opens onto the
          identical shape drawn as a real path — the dots and the logo are the
          same geometry, which is what makes it a match rather than a swap. */}
      <AbsoluteFill>
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${markScale})`,
          }}
        >
          <IconMatrix
            matrix={MARK_DOTS}
            size={196}
            at={markAt}
            origin={{ x: 0.5, y: 1 }}
            color={GREEN_MARK}
            spread={1.7}
            glow={22}
            seed="markdots"
          />
        </AbsoluteFill>
      </AbsoluteFill>

      <Grain opacity={0.055} />
    </AbsoluteFill>
  );
};


// ---------------------------------------------------------------------------
// 2 — the mark
// ---------------------------------------------------------------------------

const LockupScene: React.FC = () => {
  const local = useCurrentFrame();

  const markProgress = interpolate(local, [4, 46], [0, 1], {
    ...CLAMP,
    easing: EXPO,
  });

  return (
    <AbsoluteFill style={{ background: BLACK }}>
      <NeonAurora
        speed={0.7}
        density={0.16}
        intensity={interpolate(local, [0, 26], [1.5, 0.62], CLAMP)}
        blur={1}
        glare={0.16}
        flare={0.4}
        whiteFlare={0.2}
        thickness={0.18}
        timeOffset={6 + START_LOCKUP / 30}
      />
      <AbsoluteFill>
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 26,
          }}
        >
          <NeonLockup
            size={58}
            markProgress={markProgress}
            letter={(i) =>
              interpolate(
                local,
                [26 + stagger(i, 5, 0.8, 1, "lk"), 26 + stagger(i, 5, 0.8, 1, "lk") + 24],
                [0, 1],
                { ...CLAMP, easing: EXPO },
              )
            }
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              opacity: fadeIn(local, 56, 12),
              transform: `translateY(${travel(local, 56, 10, 24)}px)`,
            }}
          >
            <DatabricksMark size={13} opacity={0.9} />
            <span
              style={{
                fontFamily: SANS,
                fontSize: BODY_SM,
                fontWeight: 400,
                color: GRAY_50,
                letterSpacing: TIGHT,
              }}
            >
              A Databricks company
            </span>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 3 — the headline
// ---------------------------------------------------------------------------

const HeadlineScene: React.FC = () => {
  const local = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: BLACK }}>
      {/*
        The field sits above the type as it does on the site — but it is faded
        out, not CLIPPED. Cutting it at `height: 400` put a hard horizontal
        edge 4px above the headline: the bars stopped dead on a straight line
        and the type was pressed right up against it. The mask lets the field
        resolve into the stage well before the first baseline, which is what
        gives the headline air.
      */}
      <AbsoluteFill
        style={{
          maskImage:
            "linear-gradient(to bottom, #000 0%, #000 36%, transparent 56%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, #000 0%, #000 36%, transparent 56%)",
        }}
      >
        <Cam local={local} dwell={S_HEAD} depth={0} amount={0.05}>
          <NeonAurora
            speed={0.7}
            density={0.2}
            intensity={1.5}
            blur={1}
            glare={0.2}
            flare={0.6}
            whiteFlare={0.35}
            thickness={0.18}
            timeOffset={6 + START_HEAD / 30}
          />
        </Cam>
      </AbsoluteFill>

      <AbsoluteFill>
        <div
          style={{
            position: "absolute",
            left: PAD,
            top: 436,
            width: 1080,
          }}
        >
          <div>
            <Words
              text="Neon is the Postgres backend"
              at={6}
              local={local}
              size={HERO}
              color={PURE_WHITE}
              rise={30}
              base={3.2}
              travelFrames={30}
              seed="h1"
            />
          </div>
          <div>
            <Words
              text="designed for apps and agents."
              at={17}
              local={local}
              size={HERO}
              color={PURE_WHITE}
              rise={30}
              base={3.2}
              travelFrames={30}
              seed="h2"
            />
          </div>

          <div style={{ display: "flex", gap: 16, marginTop: 34 }}>
            <Pill label="Get started" at={62} local={local} index={0} />
            <Pill label="Read the docs" at={62} local={local} primary={false} index={1} />
          </div>
        </div>
      </AbsoluteFill>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 4 — the primitives
// ---------------------------------------------------------------------------



// ---------------------------------------------------------------------------
// 4 — the five primitives   (scene body lives in ./primitives)
// ---------------------------------------------------------------------------

const PrimitivesStage: React.FC = () => {
  const local = useCurrentFrame();

  /**
   * THE HANDOFF INTO THE HARD CUT.
   *
   * Primitives ends on the film's only hard cut, straight into the command
   * scene. A hard cut is supposed to change the CONTENT abruptly — that is
   * the whole point of spending one here — but this one was changing the
   * BACKGROUND abruptly as well, and in two ways at once:
   *
   *   brightness   intensity 1.1 x opacity 0.34 = 0.37 here, against 0.44
   *                on the other side. Small on its own.
   *   the mask     this scene voids the middle 42-70% of the frame so the
   *                cards read against clean black; the command scene has no
   *                mask at all. So the CENTRE of the frame — exactly where
   *                the eye is — went from empty to full of bars on one frame.
   *
   * The second one is what reads as a glitch rather than as a cut. So the
   * background is walked onto the incoming scene's exact settings over the
   * last 36 frames: the mask closes, the opacity rises, and every aurora
   * parameter lands on the value the next scene opens with. At the cut frame
   * the two fields are identical, and the hard cut cuts only the content.
   *
   * The field's own clock is already continuous across the boundary — both
   * scenes derive `timeOffset` from their global start, so the shader time is
   * one unbroken line and the bars do not teleport. That part was right; only
   * the presentation was jumping.
   */
  const merge = interpolate(local, [S_PRIM - 36, S_PRIM], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.quad),
  });
  const mask = `linear-gradient(to bottom, #000 0%, rgba(0,0,0,${merge.toFixed(3)}) 42%, rgba(0,0,0,${merge.toFixed(3)}) 70%, #000 100%)`;
  const lerp = (a: number, b: number) => a + (b - a) * merge;

  return (
    <AbsoluteFill style={{ background: BLACK }}>
      {/*
        ONE CAMERA ACROSS THE HARD CUT.
        The field's colour and pattern were matched at the boundary, but each
        scene still ran its own push, and `camera()` settles at 1.05 by 45% of
        the dwell — so the last primitives frame sat at 1.05 and the first
        command frame at 1.00. A 5% scale step on one frame, which is what was
        left kicking after the brightness was fixed.
        Both sides now derive from the SAME span (S_PRIM + S_CMD), so the push
        is a single uninterrupted move that happens to have a cut in the middle
        of it. It has settled long before the boundary, so the background is
        simply held across the cut — which is what an invisible background
        handoff actually looks like.
      */}
      <Cam local={local} dwell={S_PRIM + S_CMD} depth={0} amount={0.05}>
      <AbsoluteFill
        style={{
          opacity: lerp(0.34, 1),
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      >
        <NeonAurora
          speed={0.7}
          density={0.14}
          intensity={lerp(1.1, 0.44)}
          blur={1}
          glare={lerp(0.14, 0.1)}
          flare={lerp(0.35, 0.25)}
          whiteFlare={lerp(0.15, 0)}
          thickness={0.18}
          timeOffset={6 + START_PRIM / 30}
        />
      </AbsoluteFill>
      </Cam>

      <AbsoluteFill>
        <PrimitivesScene />
      </AbsoluteFill>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 5 — one command   (arrives on a hard cut)
// ---------------------------------------------------------------------------

const CMD = "npx neon init";

const CommandScene: React.FC = () => {
  const local = useCurrentFrame();

  const cardAt = 46;
  const cardIn = interpolate(local, [cardAt, cardAt + 18], [0.965, 1], {
    ...CLAMP,
    easing: SETTLE,
  });
  const typeAt = 66;
  const chars = Math.max(
    0,
    Math.min(
      CMD.length,
      Math.floor(interpolate(local, [typeAt, typeAt + 40], [0, CMD.length], CLAMP)),
    ),
  );
  const caretOn = Math.floor(local / 14) % 2 === 0;

  return (
    <AbsoluteFill style={{ background: BLACK }}>
      {/* continues the primitives push on the shared span — see the note
          there; restarting the camera here is what made the cut kick */}
      <Cam local={local + S_PRIM} dwell={S_PRIM + S_CMD} depth={0} amount={0.05}>
        <NeonAurora
        speed={0.7}
        density={0.14}
        intensity={0.44}
        blur={1}
        glare={0.1}
        flare={0.25}
        whiteFlare={0}
        thickness={0.18}
        timeOffset={6 + START_CMD / 30}
      />
      </Cam>

      <AbsoluteFill>
        <div style={{ position: "absolute", left: PAD, top: 128, width: 1000 }}>
          <TwoTone
            lead="Cloud primitives for the AI Engineering era."
            rest="Integrate with a single command and the LLM does the hard work."
            axis="right"
            at={4}
            local={local}
            size={H2}
            width={1000}
            seed="cmd"
          />
        </div>

        <div
          style={{
            position: "absolute",
            left: PAD,
            top: 388,
            width: 620,
            borderRadius: 14,
            background: INK_10,
            border: `1px solid ${INK_20}`,
            padding: "20px 22px",
            opacity: fadeIn(local, cardAt, 12),
            // travel clipped to 12 frames: 24px over 30 on an expo tail parks
            // the mono text sub-pixel for the last ~18 (TEXT-JITTER.md)
            transform: `translateY(${travel(local, cardAt, 24, 12)}px) scale(${cardIn})`,
          }}
        >
          <div
            style={{
              fontFamily: MONO,
              fontSize: 21,
              lineHeight: 1.4,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span style={{ color: GREEN }}>$</span>
            <span style={{ color: PURE_WHITE, letterSpacing: TIGHT }}>
              {CMD.slice(0, chars)}
            </span>
            <span
              style={{
                width: 9,
                height: 21,
                background: GREEN,
                opacity: caretOn ? 1 : 0,
                display: "inline-block",
                marginLeft: -4,
              }}
            />
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: PAD,
            top: 484,
            fontFamily: SANS,
            fontSize: BODY,
            color: GRAY_50,
            letterSpacing: TIGHT,
            opacity: fadeIn(local, 104, 14),
            transform: `translateY(${travel(local, 104, 12, 24)}px)`,
          }}
        >
          Try for yourself, start building with Neon now.
        </div>
      </AbsoluteFill>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 6 — autoscaling   (the light stage)
// ---------------------------------------------------------------------------

const CHART_W = 1124;
// 176 left the plot a 90px-tall smear on a 720p frame; the section's whole
// claim is the vertical gap between the flat line you buy and the green
// line you use, so the plot needs the height to show it.
/**
 * 232 was sized for the wide, flat act. It is also the reason the close-up
 * had a blank upper half: at the dolly's 1.26x the plot still only rendered
 * ~292px into a 720px frame, so 60% of the close-up was mint no matter where
 * the camera pointed. A taller plot is the actual fix — the framing problem
 * was a geometry problem wearing a camera problem's clothes.
 */
const CHART_H = 330;

const AutoscaleScene: React.FC = () => {
  const local = useCurrentFrame();

  const draw = drawn(local, 0, 158);
  const N = 200;

  const path = (fn: (x: number) => number) => {
    const cut = Math.max(1, Math.round(draw * N));
    let d = "";
    for (let i = 0; i <= cut; i++) {
      const x = i / N;
      const y = CHART_H - fn(x) * CHART_H * 0.86;
      d += `${i === 0 ? "M" : "L"}${(x * CHART_W).toFixed(2)} ${y.toFixed(2)}`;
      if (i < cut) d += " ";
    }
    return d;
  };

  /**
   * The envelope walked right-to-left, so the waste band can close along it.
   * Reversing the path STRING does not work — "M0 12 L4 9" reversed by tokens
   * is nonsense — the geometry has to be regenerated in the other direction.
   */
  const pathBack = (fn: (x: number) => number) => {
    const cut = Math.max(1, Math.round(draw * N));
    let d = "";
    for (let i = cut; i >= 0; i--) {
      const x = i / N;
      const y = CHART_H - fn(x) * CHART_H * 0.86;
      d += `L${(x * CHART_W).toFixed(2)} ${y.toFixed(2)} `;
    }
    return d;
  };

  const loadPath = path((x) => loadCurve(x));
  const envPath = path((x) => autoscaleEnvelope(x));
  const headX = draw * CHART_W;
  // The provisioned ceiling has to sit clearly ABOVE the envelope peak, or the
  // section argues the opposite of its own copy: the gap between the flat line
  // you pay for and the green line you actually use IS the "never overpay".
  const ceilingY = CHART_H - 0.97 * CHART_H;

  /**
   * THE REVEAL SHOT. The film's one camera move that runs backwards.
   *
   *   0-150    The scene is ALREADY in perspective and ALREADY close when the
   *            wipe hands it over — there is no static beat to sit through,
   *            the first visible frame is mid-move. The curve draws while the
   *            camera tracks its head, and the zoom RELAXES as the curve
   *            approaches its end.
   *   150      The curve completes and the camera arrives at zoom 1 and very
   *            nearly flat. This is the only frame in the scene where the
   *            layer samples 1:1.
   *   150-262  The heading drops in onto that settled frame and is held.
   *
   * Why this way round. Three things fall out of it that the push-in version
   * had to fight:
   *
   *   - No dead air on entry. A shot that appears and then waits before moving
   *     announces that the animation is a separate thing bolted onto a layout.
   *   - The type lands on an UNMAGNIFIED frame. A promoted layer is a cached
   *     raster and the compositor stretches it; text read at 1.25x is text
   *     read through a blow-up. At zoom 1 it is as crisp as unpromoted type.
   *   - The move becomes a REVEAL rather than an inspection. Pulling back to
   *     disclose the whole shape, then naming it, is the order the argument
   *     actually has: here is what happened, and here is what it means.
   *
   * The dolly is driven off `draw` rather than off frame numbers, so the zoom
   * and the data are the same clock by construction and cannot drift apart.
   */
  const CLOSE = 250;
  const dollyZ = CLOSE * (1 - draw);
  const DOLLY: [number, number][] = [[0, dollyZ]];

  const YAW: [number, number][] = [
    [0, 12],
    [158, 1.6],
    [200, 1.1],
  ];
  const PITCH: [number, number][] = [
    [0, -4.6],
    [158, -0.7],
    [200, -0.5],
  ];

  /**
   * The truck tracks the drawing head, LED at 66% of frame width so the drawn
   * curve fills the space behind it — centring a moving subject leaves half
   * the frame empty ahead of it. The follow relaxes with the zoom: by the time
   * the curve is complete the camera has stopped chasing and the plot sits
   * centred in its own layout position.
   */
  const LEAD = 0.66;
  const mag = 1150 / (1150 - dollyZ);
  const headContentX = PAD + draw * CHART_W;
  const trackX = (LEAD * 1280 - 640) / mag - headContentX + 640;
  const follow = 1 - draw;
  const TRUCK_X: [number, number][] = [[0, trackX * follow]];
  const TRUCK_Y: [number, number][] = [[0, -120 * follow]];

  /** the heading arrives only once the camera has landed */
  const headIn = interpolate(local, [86, 114], [0, 1], {
    ...CLAMP,
    easing: EXPO,
  });


  return (
    <AbsoluteFill style={{ background: MINT }}>
      {/*
        The one scene with no field behind it, and therefore the one that had
        nothing left moving once the camera came off the type. It gets depth
        instead of a zoom: the whole layout sits on a perspective rig and turns
        through five degrees into almost-flat, with the icon, the heading and
        the chart on separate Z planes so they sweep through different arcs.
        See tilt.tsx for why a 3D transform is safe on text where a 2D scale is
        not — the short version is that it forces compositor promotion, so the
        glyphs are rasterised once and resampled rather than re-snapped every
        frame.
      */}
      <Tilt
        local={local}
        yaw={YAW}
        pitch={PITCH}
        dolly={DOLLY}
        truckX={TRUCK_X}
        truckY={TRUCK_Y}
      >
        {/* furthest back — the icon reads as a mark ON the wall */}
        <Plane z={-190} style={{ opacity: headIn }}>
          <div style={{ position: "absolute", left: PAD, top: 74 }}>
          <IconMatrix
            matrix={ICON.autoscaling}
            size={44}
            at={88}
            origin={{ x: 1, y: 1 }}
            color={MINT_INK}
            spread={2.2}
            seed="asc"
          />
          </div>
        </Plane>

        {/* the claim sits at the rig's own depth */}
        <Plane z={0} style={{ opacity: headIn }}>
        <div style={{ position: "absolute", left: PAD, top: 146 }}>
          <TwoTone
            lead="Advanced autoscaling."
            rest="Keep scaling without worrying about capacity. Never overpay for resources you don't use."
            axis="down"
            at={92}
            local={local}
            size={H2}
            leadColor={MINT_INK}
            restColor={MINT_MUTED}
            width={940}
            seed="asc"
          />
        </div>
        </Plane>

        {/* the chart is the nearest plane, so it sweeps the widest arc — the
            parallax between it and the heading is what reads as depth */}
        <Plane z={150}>
        <div style={{ position: "absolute", left: PAD, top: 318 }}>
          <svg
            width={CHART_W}
            height={CHART_H}
            viewBox={`0 0 ${CHART_W} ${CHART_H}`}
            style={{ display: "block", overflow: "visible" }}
          >
            {/*
              THE WASTE. This is the fix for the empty upper half of the frame,
              and it is not a decoration — it is the section's actual claim.
              "Never overpay for resources you don't use" IS the gap between
              the flat line a fixed plan makes you buy and the green line you
              actually consume. Leaving that gap undrawn meant the camera was
              moving in on a blank field with a curve at the bottom of it; now
              the space it magnifies is the argument, hatched so it reads as
              capacity rather than as background.
            */}
            <defs>
              <pattern
                id="waste-hatch"
                patternUnits="userSpaceOnUse"
                width={9}
                height={9}
                patternTransform="rotate(-30)"
              >
                <line
                  x1={0}
                  y1={0}
                  x2={0}
                  y2={9}
                  stroke="rgba(0,0,0,0.8)"
                  strokeWidth={1}
                />
              </pattern>
              {/* the hatch fades out toward the head so the newest capacity
                  is not yet judged — the verdict trails the data */}
              <linearGradient id="waste-fade" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="#fff" stopOpacity={0.8} />
                <stop offset="72%" stopColor="#fff" stopOpacity={0.72} />
                <stop offset="100%" stopColor="#fff" stopOpacity={0} />
              </linearGradient>
              <mask id="waste-mask">
                <rect
                  x={0}
                  y={0}
                  width={headX}
                  height={CHART_H}
                  fill="url(#waste-fade)"
                />
              </mask>
            </defs>
            <path
              d={`M0 ${ceilingY} L${headX.toFixed(2)} ${ceilingY} ${pathBack(
                (x) => autoscaleEnvelope(x),
              )} Z`}
              fill="url(#waste-hatch)"
              mask="url(#waste-mask)"
              opacity={0.9}
            />

            {/* what a fixed plan makes you buy: flat, and far above the load */}
            <line
              x1={0}
              x2={headX}
              y1={ceilingY}
              y2={ceilingY}
              stroke="rgba(0,0,0,0.42)"
              strokeWidth={2}
              strokeDasharray="7 7"
            />
            {/* what Neon allocates: it tracks */}
            <path
              d={`${envPath} L${headX.toFixed(2)} ${CHART_H} L0 ${CHART_H} Z`}
              fill={GREEN}
              opacity={0.16}
            />
            <path
              d={envPath}
              fill="none"
              stroke={GREEN}
              strokeWidth={3.4}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {/* the workload itself */}
            <path
              d={loadPath}
              fill="none"
              stroke="rgba(0,0,0,0.5)"
              strokeWidth={2.2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <line
              x1={0}
              x2={CHART_W}
              y1={CHART_H}
              y2={CHART_H}
              stroke="rgba(0,0,0,0.12)"
              strokeWidth={1}
            />
          </svg>

          <div style={{ display: "flex", gap: 30, marginTop: 18 }}>
            {[
              { c: GREEN, label: "Neon autoscaling" },
              { c: "rgba(0,0,0,0.34)", label: "Database load" },
              { c: "rgba(0,0,0,0.3)", label: "Fixed-resource provisioned" },
            ].map((l, i) => (
              <div
                key={l.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  opacity: fadeIn(local, 128 + stagger(i, 5, 0.9, 1, "lg"), 10),
                  transform: `translateY(${travel(
                    local,
                    128 + stagger(i, 5, 0.9, 1, "lg"),
                    8,
                    12,
                  )}px)`,
                }}
              >
                <span
                  style={{
                    width: 14,
                    height: 2,
                    background: l.c,
                    borderRadius: 2,
                  }}
                />
                <span
                  style={{
                    fontFamily: SANS,
                    fontSize: CAPTION,
                    color: MINT_MUTED,
                    letterSpacing: TIGHT,
                  }}
                >
                  {l.label}
                </span>
              </div>
            ))}
          </div>
        </div>
        </Plane>
      </Tilt>

      {/* the sheen sits OUTSIDE the rig on purpose: it is the light in the
          room, not a surface of the object, and putting any painted layer
          inside a preserve-3d subtree risks flattening it */}
      <TiltSheen local={local} yaw={YAW} span={12} tone="dark" strength={0.055} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 7 — branching
// ---------------------------------------------------------------------------

const PITCH = 13;
const COLS = 84;
const ROWS = 18;
const TRUNK = 9;

type Branch = { at: number; col: number; dir: -1 | 1; rise: number; run: number; label: string };

const BRANCHES: Branch[] = [
  { at: 52, col: 20, dir: -1, rise: 6, run: 20, label: "Copy-on-write" },
  { at: 66, col: 36, dir: 1, rise: 5, run: 20, label: "Anonymization" },
  { at: 74, col: 52, dir: -1, rise: 3, run: 16, label: "Ephemerality" },
];

/**
 * The branch diagram drawn entirely in the lattice — one `DotGrid` whose `k`
 * function is the diagram. `main` runs left to right, three branches fork off
 * at 45° and level out, and the third one deletes itself again at frame 118,
 * which is what "obsolete branches delete themselves automatically" means.
 */
const BranchScene: React.FC = () => {
  const local = useCurrentFrame();

  const trunk = interpolate(local, [26, 74], [0, 1], { ...CLAMP, easing: EXPO });

  const branchProgress = (b: Branch) =>
    interpolate(local, [b.at, b.at + 40], [0, 1], { ...CLAMP, easing: EXPO });

  // ephemerality: the last branch shrinks away again
  const decay = interpolate(local, [124, 150], [1, 0], {
    ...CLAMP,
    easing: EXPO,
  });

  const cellK = (col: number, row: number): number => {
    if (row === TRUNK) {
      return col / COLS <= trunk ? 7 : 0;
    }
    for (let i = 0; i < BRANCHES.length; i++) {
      const b = BRANCHES[i];
      const p = branchProgress(b);
      const life = i === 2 ? decay : 1;
      if (p <= 0 || life <= 0.02) continue;
      const len = b.rise + b.run;
      const drawnCells = p * len;

      const dy = (row - TRUNK) * b.dir;
      if (dy <= 0) continue;
      // the 45° leg
      if (dy <= b.rise && col === b.col + dy) {
        return dy <= drawnCells ? 7 * life : 0;
      }
      // the level run
      if (dy === b.rise) {
        const along = col - (b.col + b.rise);
        if (along > 0 && along <= b.run) {
          return b.rise + along <= drawnCells ? 7 * life : 0;
        }
      }
    }
    return 0;
  };

  const BR_YAW: [number, number][] = [
    [0, -11],
    [S_BRANCH * 0.8, -1.3],
    [S_BRANCH, -0.6],
  ];

  return (
    <AbsoluteFill style={{ background: BLACK }}>
      <Cam local={local} dwell={S_BRANCH} depth={0} amount={0.05}>
        <NeonAurora
        speed={0.7}
        density={0.12}
        intensity={0.4}
        blur={1}
        glare={0.1}
        flare={0.2}
        whiteFlare={0}
        thickness={0.18}
        timeOffset={6 + START_BRANCH / 30}
      />
      </Cam>

      {/*
        The other diagram in the film, and the other scene whose content is a
        flat artifact being presented rather than a field that lives on its
        own. It gets the same rig — but yawed the OTHER way, so the two
        diagrams are not the same gesture performed twice. The graph sits
        nearest the viewer and the copy behind it, which is the reverse
        arrangement to the autoscaling scene as well.
      */}
      {/* the mirrored gesture, and deliberately the SIMPLE one: it arrives
          tilted and settles toward flat, where the autoscaling scene starts
          flat and turns away. Two diagrams, two opposite arcs. */}
      <Tilt
        local={local}
        yaw={BR_YAW}
        pitch={[
          [0, -4.4],
          [S_BRANCH * 0.8, -0.6],
          [S_BRANCH, -0.3],
        ]}
      >
        <Plane z={-150}>
        <div style={{ position: "absolute", left: PAD, top: 68 }}>
          <IconMatrix
            matrix={GLYPH.branch}
            size={40}
            at={2}
            origin={{ x: 0, y: 0.5 }}
            color={GREEN}
            spread={2}
            seed="brn"
          />
        </div>

        </Plane>

        <Plane z={-40}>
        <div style={{ position: "absolute", left: PAD, top: 134 }}>
          <TwoTone
            lead="Instant branching."
            rest="Develop and test with efficient copies of any database to eliminate surprises in production deploys."
            axis="left"
            at={10}
            local={local}
            size={H2}
            width={960}
            seed="brn"
          />
        </div>
        </Plane>

        {/* the graph is the nearest plane here — the reverse of the chart
            scene, so the depth reads differently even though the rig is the
            same component */}
        <Plane z={120}>
        <div
          style={{
            position: "absolute",
            left: PAD,
            top: 438,
          }}
        >
          <DotGrid
            cols={COLS}
            rows={ROWS}
            pitch={PITCH}
            k={cellK}
            color={(col) =>
              `color-mix(in srgb, ${GREEN} ${100 - (col / COLS) * 55}%, ${TEAL})`
            }
            glow={7}
          />

          {/* `main`, and what each fork is for */}
          <div
            style={{
              position: "absolute",
              left: 0,
              // clear of the trunk, not tucked under it
              top: TRUNK * PITCH + 30,
              fontFamily: MONO,
              fontSize: CAPTION,
              color: GRAY_50,
              opacity: fadeIn(local, 30, 12),
            }}
          >
            main
          </div>

          {BRANCHES.map((b, i) => {
            const p = branchProgress(b);
            const endCol = b.col + b.rise + b.run;
            const endRow = TRUNK + b.rise * b.dir;
            const o =
              fadeIn(local, b.at + 30, 12) * (i === 2 ? decay : 1) * Math.min(1, p * 1.6);
            return (
              <div
                key={b.label}
                style={{
                  position: "absolute",
                  // a label butted against the last dot of its own
                  // branch reads as part of the graph; give it real air
                  left: endCol * PITCH + 26,
                  top: endRow * PITCH - 7,
                  fontFamily: SANS,
                  fontSize: CAPTION,
                  color: GRAY_80,
                  letterSpacing: TIGHT,
                  whiteSpace: "nowrap",
                  opacity: o,
                  transform: `translateX(${travel(local, b.at + 30, -10, 22)}px)`,
                }}
              >
                {b.label}
              </div>
            );
          })}
        </div>
        </Plane>
      </Tilt>

      <TiltSheen local={local} yaw={BR_YAW} span={11} strength={0.05} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};


// ---------------------------------------------------------------------------
// 9 — one number
// ---------------------------------------------------------------------------

const StatScene: React.FC = () => {
  const local = useCurrentFrame();
  // lands on frame 46 and is then held for the remaining ~58, because the
  // point of the shot is the settled figure, not the spinning of it
  const value = Math.round(countUp(local, 8, 12_000_000, 38));

  return (
    <AbsoluteFill style={{ background: BLACK }}>
      <Cam local={local} dwell={S_STAT} depth={0} amount={0.06}>
      <AbsoluteFill style={{ opacity: 0.42 }}>
        <DotGrid
          cols={96}
          rows={54}
          pitch={14}
          k={(col, row) => {
            const d = Math.hypot((col - 48) / 48, (row - 27) / 27);
            const n = random(`sf-${col}-${row}`);
            return d > 0.95 || n < 0.55 ? 0 : n > 0.9 ? 4 : 2;
          }}
          scale={(col, row) =>
            springAt(
              local,
              30,
              6 + Math.hypot(col - 48, row - 27) * 0.7,
              20,
              90,
            )
          }
          color={GREEN}
          opacity={(col, row) => {
            const d = Math.hypot((col - 48) / 48, (row - 27) / 27);
            // clear a well through the middle band: the digits need unlit
            // ground under them, otherwise the texture reads through the
            // counters and the number stops being a number
            const band = Math.max(
              0,
              Math.min(1, (Math.abs(row - 27) - 5) / 6),
            );
            return 0.34 * (1 - d) * band;
          }}
        />
      </AbsoluteFill>
      </Cam>

      <AbsoluteFill>
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              fontFamily: SANS,
              fontSize: 92,
              fontWeight: 400,
              color: PURE_WHITE,
              letterSpacing: TIGHTER,
              lineHeight: LH_NONE,
              fontVariantNumeric: "tabular-nums",
              opacity: fadeIn(local, 8, 10),
              // 36 frames of spring on 92px type crawls for most of its tail;
              // 18 keeps the whole move above ~0.5px/frame
              transform: `scale(${interpolate(local, [8, 26], [0.95, 1], {
                ...CLAMP,
                easing: SETTLE,
              })})`,
            }}
          >
            {value.toLocaleString("en-US")}
          </div>
          <div
            style={{
              marginTop: 20,
              fontFamily: SANS,
              fontSize: 22,
              color: GRAY_50,
              letterSpacing: TIGHT,
              opacity: fadeIn(local, 52, 14),
              transform: `translateY(${travel(local, 52, 14, 26)}px)`,
            }}
          >
            Postgres databases started daily.
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 10 — the close
// ---------------------------------------------------------------------------

const OutroScene: React.FC = () => {
  const local = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: CTA_BG }}>
      {/*
        The field runs the FULL frame, faded in from above rather than clipped.
        Insetting it to `top: 300` left the upper 300px as a flat #151617 panel
        with a hard horizontal seam across the middle of the shot — which reads
        as a grey block someone forgot to fill, not as a stage. Neon's CTA
        section really is #151617, but on a page that colour is bounded by
        layout; in a frame it needs the field to resolve into it.
      */}
      <Cam local={local} dwell={S_OUTRO} depth={0} amount={0.045}>
      <AbsoluteFill
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 28%, #000 62%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 28%, #000 62%)",
        }}
      >
        <NeonAurora
          speed={0.7}
          density={0.18}
          intensity={interpolate(local, [0, 60], [0.5, 1.15], {
            ...CLAMP,
            easing: EXPO,
          })}
          blur={1}
          glare={0.18}
          flare={0.5}
          whiteFlare={0.25}
          thickness={0.18}
          timeOffset={6 + START_OUTRO / 30}
        />
      </AbsoluteFill>
      </Cam>

      <AbsoluteFill>
        <div
          style={{
            position: "absolute",
            left: PAD,
            top: 168,
            width: 1100,
          }}
        >
          <div>
            <Words
              text="The world's most advanced"
              at={6}
              local={local}
              size={DISPLAY}
              color={PURE_WHITE}
              rise={28}
              base={3}
              travelFrames={30}
              lineHeight={LH_NONE}
              seed="o1"
            />
          </div>
          <div style={{ marginTop: 8 }}>
            <Words
              text="backend platform."
              at={16}
              local={local}
              size={DISPLAY}
              color={PURE_WHITE}
              rise={28}
              base={3}
              travelFrames={30}
              lineHeight={LH_NONE}
              seed="o2"
            />
          </div>
          <div
            style={{
              marginTop: 26,
              fontFamily: SANS,
              fontSize: 21,
              color: GRAY_50,
              letterSpacing: TIGHT,
              opacity: fadeIn(local, 58, 16),
              transform: `translateY(${travel(local, 58, 14, 28)}px)`,
            }}
          >
            Trusted by developers, ready for agents.
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: PAD,
            bottom: 76,
            opacity: fadeIn(local, 88, 18),
            transform: `translateY(${travel(local, 88, 12, 30)}px)`,
          }}
        >
          <NeonLockup size={30} markProgress={1} letter={() => 1} />
        </div>
      </AbsoluteFill>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// The cut
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// 11 — sign-off   (after the credits: the mark alone)
// ---------------------------------------------------------------------------

/**
 * The post-credits beat. The closing statement has already landed and left;
 * this is the film putting its name down and stopping.
 *
 * Deliberately the quietest frame in the cut: pure stage black rather than the
 * CTA grey, no field, no camera, no copy. The lockup draws its outline, floods
 * its fill, writes NEON one glyph at a time, and then everything holds
 * perfectly still to the last frame. Nothing else is allowed on screen — a
 * sign-off that also sells is not a sign-off.
 */
const SignoffScene: React.FC = () => {
  const local = useCurrentFrame();

  const markProgress = interpolate(local, [6, 46], [0, 1], {
    ...CLAMP,
    easing: EXPO,
  });
  // the wordmark waits for the mark to have flooded, then lands on a
  // compressing stagger — the same grammar the opening lockup used, so the
  // film ends in the language it started in
  const letter = (i: number) => {
    const d = 34 + stagger(i, 5, 0.78, 0.9, "sign");
    return interpolate(local, [d, d + 18], [0, 1], { ...CLAMP, easing: EXPO });
  };

  const glow = interpolate(local, [30, 62, 96], [0, 0.5, 0.34], CLAMP);

  return (
    <AbsoluteFill
      style={{
        background: BLACK,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <AbsoluteFill
        style={{
          background: `radial-gradient(38% 44% at 50% 50%, ${GREEN}1c 0%, transparent 70%)`,
          opacity: glow,
        }}
      />
      <NeonLockup size={64} markProgress={markProgress} letter={letter} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

export const IntroducingNeonDemo: React.FC = () => (
  <AbsoluteFill style={{ background: BLACK }}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={S_HERO}>
        <HeroScene />
      </TransitionSeries.Sequence>

      {/* the field's own bars close over the cut and the mark is behind them */}
      <TransitionSeries.Transition
        timing={linearTiming({ durationInFrames: T_BARS })}
        presentation={auroraSweep({ from: "left" })}
      />

      <TransitionSeries.Sequence durationInFrames={S_LOCKUP}>
        <LockupScene />
      </TransitionSeries.Sequence>

      {/* same thought, so the quiet one */}
      <TransitionSeries.Transition
        timing={linearTiming({ durationInFrames: T_LIFT })}
        presentation={lift({ px: 44 })}
      />

      <TransitionSeries.Sequence durationInFrames={S_HEAD}>
        <HeadlineScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        timing={linearTiming({ durationInFrames: T_DOTS })}
        presentation={dotWipe({ angle: 108, pitch: 22 })}
      />

      <TransitionSeries.Sequence durationInFrames={S_PRIM}>
        <PrimitivesStage />
      </TransitionSeries.Sequence>

      {/* --- the one hard cut in the film. No transition element at all: the
          five primitives are on screen, and then the command that installs
          them is. Nothing else in the cut is allowed to be this abrupt. --- */}

      <TransitionSeries.Sequence durationInFrames={S_CMD}>
        <CommandScene />
      </TransitionSeries.Sequence>

      {/* black → mint is the biggest tonal jump in the film, so it gets the
          lattice, which can carry a colour change inside itself */}
      <TransitionSeries.Transition
        timing={linearTiming({ durationInFrames: T_DOTS })}
        presentation={dotWipe({ angle: 254, pitch: 18 })}
      />

      <TransitionSeries.Sequence durationInFrames={S_SCALE}>
        <AutoscaleScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        timing={linearTiming({ durationInFrames: T_BARS })}
        presentation={auroraSweep({ from: "right" })}
      />

      <TransitionSeries.Sequence durationInFrames={S_BRANCH}>
        <BranchScene />
      </TransitionSeries.Sequence>

      {/* the one DOWNWARD lift in the film: outgoing sinks, incoming arrives
          from above. Every other lift here goes up, and a run of identical
          gestures is what makes a cut list feel like a deck advancing. */}
      <TransitionSeries.Transition
        timing={linearTiming({ durationInFrames: T_LIFT_S })}
        presentation={lift({ px: -40 })}
      />

      <TransitionSeries.Sequence durationInFrames={S_STAT}>
        <StatScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        timing={linearTiming({ durationInFrames: T_DOTS_S })}
        presentation={dotWipe({ angle: 296, pitch: 26 })}
      />

      <TransitionSeries.Sequence durationInFrames={S_OUTRO}>
        <OutroScene />
      </TransitionSeries.Sequence>

      {/* the slowest, simplest boundary in the film — nothing new is
          introduced at the end */}
      <TransitionSeries.Transition
        timing={linearTiming({ durationInFrames: T_SIGNOFF })}
        presentation={lift({ px: 30 })}
      />

      <TransitionSeries.Sequence durationInFrames={S_SIGNOFF}>
        <SignoffScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
