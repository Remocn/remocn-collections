import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";

import { ShaderSmokeRing } from "@/components/remocn/shader-smoke-ring";

import { NeonAurora } from "./aurora";
import { HatchedArea, StatusLine, panel, wellStyle } from "./console";
import { ICON, IconMatrix, DotGrid } from "./dot-matrix";
import { DatabricksMark, NeonLockup } from "./logo";
import { countUp, fadeIn, springAt, stagger, travel } from "./motion";
import { autoscaleEnvelope, loadCurve } from "./spectrum";
import {
  BLACK,
  BODY,
  BODY_SM,
  CAPTION,
  CLAMP,
  DISPLAY,
  GRAY_50,
  GRAY_80,
  GREEN,
  H2,
  H3,
  LH_DENSE,
  MONO,
  PURE_WHITE,
  SANS,
  TIGHT,
  TIGHTER,
  UI_MUTED_FG,
  WHITE,
} from "./theme";
import { auroraSweep, dotWipe, lift } from "./transitions";
import { Cam, Grain, TwoTone, Words } from "./type";

/**
 * remocn ✕ Neon — a sponsor spot.
 *
 * The brand kit in this folder (theme / motion / logo / dot-matrix / aurora /
 * console / transitions / tilt) is lifted wholesale from the standalone
 * `introducing-neon` film in ~/projects/opensource/remocn-neon, so the two cuts
 * share a palette, a motion grammar and a set of devices. This is a different
 * cut, not a shorter one: it runs the house sponsor formula (hook → reveal →
 * heading breaker → product beats → proof number → CTA → Remocn ✕ lockup) and
 * it sells Neon's CURRENT positioning, which moved on after the film was made —
 * "the Postgres backend designed for apps and agents", a Databricks company,
 * with Better Auth, Functions, Object Storage and an AI Gateway beside the
 * database.
 *
 * Two continuity devices carry across the cuts. The aurora is ONE field on ONE
 * clock — every scene that shows it passes its own absolute start as
 * `timeOffset`, so the bars travel through the boundaries instead of restarting.
 * And the transitions are Neon's own wipes, never covers: a front crosses the
 * frame with the brand texture riding only in a narrow band, so no legible
 * headline is ever sitting under an opaque plate.
 */

const EASE_OUT = Easing.out(Easing.cubic);

/** the site's left gutter, on a 1280 stage */
const PAD = 78;

// ---------------------------------------------------------------------------
// Scene timings (frames @ 30fps). Transitions overlap, so each is subtracted
// once from the total. Dwells are deliberately non-repeating and the transition
// type changes four times across seven scenes.
// ---------------------------------------------------------------------------
const S_HOOK = 70;
const S_REVEAL = 104;
const S_HEAD = 96;
const BEAT_DURS = [56, 62, 56];
const S_BEATS = BEAT_DURS.reduce((a, b) => a + b, 0); // 174
const S_COUNT = 70;
const S_CMD = 72;
const S_OUTRO = 180;

const T_AURORA = 24;
const T_LIFT = 20;
const T_DOTS = 28;
const T_AURORA_2 = 24;
const T_LIFT_S = 18;
const T_DOTS_S = 26;

/**
 * Absolute scene starts. Used ONLY to feed the shared aurora clock — the scenes
 * themselves all run on their own local frame inside the TransitionSeries.
 */
const START_HOOK = 0;
const START_REVEAL = START_HOOK + S_HOOK - T_AURORA;
const START_HEAD = START_REVEAL + S_REVEAL - T_LIFT;
const START_BEATS = START_HEAD + S_HEAD - T_DOTS;
const START_COUNT = START_BEATS + S_BEATS - T_AURORA_2;
const START_CMD = START_COUNT + S_COUNT - T_LIFT_S;

export const SPONSOR_NEON_DURATION =
  S_HOOK +
  S_REVEAL +
  S_HEAD +
  S_BEATS +
  S_COUNT +
  S_CMD +
  S_OUTRO -
  (T_AURORA + T_LIFT + T_DOTS + T_AURORA_2 + T_LIFT_S + T_DOTS_S);

/** the aurora's own clock, in seconds, offset so the field is already alive */
const auroraClock = (start: number): number => 6 + start / 30;

// ===========================================================================
// 1 — the hook. The aurora is still igniting, so the line lands on an almost
// empty field and the field is what fills the rest of the dwell.
// ===========================================================================
const HookScene: React.FC = () => {
  const local = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: BLACK }}>
      <Cam local={local} dwell={S_HOOK} amount={0.03}>
        <NeonAurora
          speed={0.7}
          density={interpolate(local, [0, 44], [0.02, 0.15], CLAMP)}
          intensity={interpolate(local, [0, 30], [0.4, 1.35], CLAMP)}
          blur={interpolate(local, [0, 40], [1, 0.5], CLAMP)}
          glare={0.14}
          flare={0.3}
          whiteFlare={interpolate(local, [0, 36], [0, 0.55], CLAMP)}
          thickness={0.18}
          timeOffset={auroraClock(START_HOOK)}
        />
      </Cam>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(120% 120% at 50% 46%, rgba(12,13,13,0.25) 0%, rgba(12,13,13,0.82) 100%)",
        }}
      />
      <AbsoluteFill
        style={{ alignItems: "center", justifyContent: "center" }}
      >
        <Words
          text="Say hello to my new sponsor"
          at={8}
          local={local}
          size={H2}
          color={WHITE}
          weight={400}
          rise={20}
          base={3.2}
          seed="hook"
          style={{ textAlign: "center" }}
        />
      </AbsoluteFill>
      <Grain opacity={0.055} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// 2 — the reveal. The mark draws its own outline, the fill floods in behind it,
// then the four glyphs of NEON are unmasked from their own baselines upward on a
// compressing stagger. The logo is the real one, untouched: Neon's guidelines
// forbid recolouring or reconfiguring it, so only the reveal is animated.
// ===========================================================================
const RevealScene: React.FC = () => {
  const local = useCurrentFrame();

  const markProgress = interpolate(local, [4, 46], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });

  return (
    <AbsoluteFill style={{ background: BLACK }}>
      <Cam local={local} dwell={S_REVEAL} amount={0.028}>
        <NeonAurora
          speed={0.7}
          density={0.16}
          intensity={interpolate(local, [0, 26], [1.5, 0.62], CLAMP)}
          blur={1}
          glare={0.16}
          flare={0.4}
          whiteFlare={0.2}
          thickness={0.18}
          timeOffset={auroraClock(START_REVEAL)}
        />
      </Cam>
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
          letter={(i) => {
            const d = 26 + stagger(i, 5, 0.8, 1, "lk");
            return interpolate(local, [d, d + 24], [0, 1], {
              ...CLAMP,
              easing: EASE_OUT,
            });
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 9,
            opacity: fadeIn(local, 56, 12),
            // X, not Y — a baseline snapped to a whole pixel cannot render a
            // sub-pixel vertical move, and this line is small enough that the
            // tick would be the loudest thing in the frame
            transform: `translateX(${travel(local, 56, -12, 10)}px)`,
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
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// 3 — the heading breaker. Its own scene, with no visualisation beside it: the
// two-tone paragraph is Neon's most recognisable typographic move and it needs
// the frame. Copy is the live hero, verbatim.
// ===========================================================================
const HeadScene: React.FC = () => {
  const local = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: BLACK }}>
      <Cam local={local} dwell={S_HEAD} depth={1} amount={0.03}>
        {/* 0.18, not 0.12: `lift` drops the outgoing scene to zero at p=0.3 and
            does not reveal this one until p=0.34, so whatever is on this plate
            IS the frame for a beat. At 0.12 the field was invisible and the
            boundary read as a cut to black. */}
        <AbsoluteFill style={{ opacity: 0.18 }}>
          <NeonAurora
            speed={0.7}
            density={0.15}
            intensity={0.9}
            blur={0.9}
            glare={0.1}
            flare={0.25}
            whiteFlare={0}
            thickness={0.18}
            timeOffset={auroraClock(START_HEAD)}
          />
        </AbsoluteFill>
      </Cam>
      <AbsoluteFill
        style={{ justifyContent: "center", paddingLeft: PAD, paddingRight: PAD }}
      >
        {/* at={0}, not 6: the words have to be ALREADY ARRIVING by the time the
            lift uncovers this scene, or the entrance is spent behind an opacity
            of zero and the frame is blank when it finally shows. */}
        <TwoTone
          lead="Neon is the Postgres backend designed for apps and agents."
          rest="Cloud primitives for the AI Engineering era."
          at={0}
          local={local}
          size={46}
          width={980}
          seed="head"
        />
      </AbsoluteFill>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// 4 — three product beats, hard-cut inside one scene. Copy left on the site's
// gutter, the visual right. Each visual is a different register of the same
// brand: a dot lattice, a product chart, then the real decoded auth icon.
//
// The lattice is the find that made the film: Neon's own icons are a square
// grid where every cell holds a circle whose diameter is quantised to k/11 of
// the pitch, so an icon is literally a grid of digits and can be animated.
// ===========================================================================
type Beat = {
  index: string;
  lead: string;
  rest: string;
  visual: React.FC<{ local: number }>;
};

/**
 * Branching, authored in the lattice's own language rather than borrowed from
 * the film's abstract `GLYPH.branch` — that one reads as scattered dots at this
 * size, because it was drawn to sit at 56px in a card header, not to carry a
 * beat. The point of the k/11 ladder is that you can hand it a diagram and the
 * lattice BECOMES the diagram: 7 is a commit node, 5 is the line between them,
 * so this is a trunk with a branch diverging up and running parallel. The
 * wavefront starts bottom-left, so it draws along the trunk and then up the
 * branch in the order you would actually read it.
 */
const BRANCH_MATRIX = [
  "0000000755755",
  "0000005000000",
  "0000050000000",
  "0000500000000",
  "7557555755575",
];

const BranchVisual: React.FC<{ local: number }> = () => (
  <IconMatrix
    matrix={BRANCH_MATRIX}
    size={392}
    at={6}
    origin={{ x: 0, y: 1 }}
    color={GREEN}
    glow={16}
    spread={2.6}
    seed="branch"
  />
);

/**
 * The autoscaling beat, in Neon's product vocabulary rather than the marketing
 * site's: a panel, a square breathing status dot, fenced mono meta, and the
 * hatched chart — a monotone line over a gradient area with an 8px vertical
 * stripe pattern. The load trace is the demand curve; the second, calmer line
 * is its trailing-max envelope, which is the whole point of autoscaling — it
 * rises instantly and releases slowly.
 */
const AutoscaleVisual: React.FC<{ local: number }> = ({ local }) => {
  const W = 372;
  const H = 132;
  const SAMPLES = 96;
  const load = React.useMemo(
    () =>
      Array.from({ length: SAMPLES }, (_, i) => loadCurve(i / (SAMPLES - 1))),
    [],
  );
  const envelope = React.useMemo(
    () =>
      Array.from({ length: SAMPLES }, (_, i) =>
        autoscaleEnvelope(i / (SAMPLES - 1)),
      ),
    [],
  );
  const p = interpolate(local, [8, 50], [0, 1], { ...CLAMP, easing: EASE_OUT });

  return (
    <div
      style={{
        ...panel,
        width: W + 36,
        padding: 18,
        opacity: fadeIn(local, 4, 10),
        // the panel carries mono type (the status line), so it moves on X too
        transform: `translateX(${travel(local, 4, 18, 10)}px)`,
      }}
    >
      <StatusLine
        status="scaling"
        state="scaling"
        segments={["0.25 — 8 CU", "autoscale"]}
        local={local}
        at={8}
      />
      <div style={{ position: "relative", height: H, marginTop: 16 }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.4 }}>
          <HatchedArea
            width={W}
            height={H}
            values={envelope}
            progress={p}
            color={GREEN}
            strokeWidth={1}
          />
        </div>
        <HatchedArea
          width={W}
          height={H}
          values={load}
          progress={p}
          color={GREEN}
          strokeWidth={2}
        />
      </div>
    </div>
  );
};

const AuthVisual: React.FC<{ local: number }> = ({ local }) => (
  <IconMatrix
    matrix={ICON.auth}
    size={212}
    at={6}
    origin={{ x: 0.5, y: 0.5 }}
    color={GREEN}
    glow={18}
    spread={2.2}
    seed="auth"
  />
);

/**
 * The three headings are camelCase identifiers, not sentences — Neon sells a
 * backend "for apps and agents", so its features are named the way the code
 * that calls them is named. All three carry it, because one beat in a different
 * case would read as a typo rather than as a register.
 *
 * Note the consequence for motion: `Words` staggers on spaces, and a camelCase
 * heading is a single token, so the lead now arrives as ONE mass on the X
 * travel with a single opacity ramp instead of a word cascade. That is fine —
 * and it is why the sublines keep their normal sentence casing, since the
 * cascade still has to live somewhere in the beat.
 */
const BEATS: Beat[] = [
  {
    index: "01",
    lead: "instantBranching",
    rest: "Develop and test with efficient copies of any database",
    visual: BranchVisual,
  },
  {
    index: "02",
    lead: "advancedAutoscaling",
    rest: "Never overpay for resources you don't use",
    visual: AutoscaleVisual,
  },
  {
    index: "03",
    lead: "managedBetterAuth",
    rest: "User authentication and management built into the database",
    visual: AuthVisual,
  },
];

const BEAT_STARTS = BEAT_DURS.map((_, i) =>
  BEAT_DURS.slice(0, i).reduce((a, b) => a + b, 0),
);

const BeatsScene: React.FC = () => {
  const frame = useCurrentFrame();

  let active = 0;
  for (let i = 0; i < BEAT_STARTS.length; i++) {
    if (frame >= BEAT_STARTS[i]) active = i;
  }
  const local = frame - BEAT_STARTS[active];
  const beat = BEATS[active];
  const Visual = beat.visual;

  return (
    <AbsoluteFill style={{ background: BLACK }}>
      {/* a faint lattice texture, held across all three beats so the hard cuts
          land on the same ground rather than on three different stages */}
      <Cam local={frame} dwell={S_BEATS} depth={2} amount={0.026}>
        <AbsoluteFill style={{ opacity: 0.16 }}>
          <DotGrid
            cols={82}
            rows={46}
            pitch={16}
            k={(c, r) => {
              const n = random(`bg-${c}-${r}`);
              return n < 0.62 ? 0 : n > 0.94 ? 4 : 2;
            }}
            scale={() => 1}
            color={GREEN}
            opacity={(c) => 0.5 * (1 - c / 82)}
          />
        </AbsoluteFill>
      </Cam>

      <AbsoluteFill
        style={{
          alignItems: "center",
          flexDirection: "row",
          paddingLeft: PAD,
          paddingRight: PAD,
        }}
      >
        <div style={{ width: 520, flexShrink: 0 }}>
          <div
            style={{
              fontFamily: MONO,
              fontSize: CAPTION,
              color: GREEN,
              letterSpacing: TIGHT,
              opacity: fadeIn(local, 2, 8),
              marginBottom: 18,
            }}
          >
            {beat.index} / 03
          </div>
          <div style={{ marginBottom: 14 }}>
            <Words
              text={beat.lead}
              at={4}
              local={local}
              size={H3}
              color={PURE_WHITE}
              weight={400}
              rise={22}
              base={3.4}
              seed={`lead-${beat.index}`}
            />
          </div>
          <div style={{ width: 470 }}>
            <Words
              text={beat.rest}
              at={11}
              local={local}
              size={BODY_SM}
              color={UI_MUTED_FG}
              weight={400}
              rise={14}
              base={2.2}
              lineHeight={1.45}
              tracking={TIGHT}
              seed={`rest-${beat.index}`}
            />
          </div>
        </div>
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Visual local={local} />
        </div>
      </AbsoluteFill>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// 5 — the proof. One number, plain, no suffix. The lattice behind it assembles
// outward from the centre and clears a band for the type.
// ===========================================================================
const CountScene: React.FC = () => {
  const local = useCurrentFrame();
  const { fps } = useVideoConfig();

  const value = countUp(local, 6, 12_000_000, 40);
  const shown = Math.round(value).toLocaleString("en-US");

  return (
    <AbsoluteFill style={{ background: BLACK }}>
      <Cam local={local} dwell={S_COUNT} depth={1} amount={0.03}>
        <AbsoluteFill
          style={{ alignItems: "center", justifyContent: "center" }}
        >
          <DotGrid
            cols={80}
            rows={45}
            pitch={16}
            k={(c, r) => {
              const d = Math.hypot((c - 40) / 40, (r - 22.5) / 22.5);
              const n = random(`ct-${c}-${r}`);
              return d > 0.94 || n < 0.5 ? 0 : n > 0.88 ? 4 : 2;
            }}
            scale={(c, r) =>
              springAt(local, fps, 4 + Math.hypot(c - 40, r - 22.5) * 0.62, 20, 90)
            }
            color={GREEN}
            opacity={(c, r) => {
              const d = Math.hypot((c - 40) / 40, (r - 22.5) / 22.5);
              // clear a band through the middle so the number sits on ground,
              // not on texture
              const band = Math.min(1, Math.abs(r - 22.5) / 7);
              return 0.34 * (1 - d) * band;
            }}
          />
        </AbsoluteFill>
      </Cam>
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontSize: DISPLAY,
            fontWeight: 500,
            color: PURE_WHITE,
            letterSpacing: TIGHTER,
            lineHeight: LH_DENSE,
            fontVariantNumeric: "tabular-nums",
            opacity: fadeIn(local, 4, 10),
          }}
        >
          {shown}
        </div>
        <Words
          text="Postgres databases started daily"
          at={18}
          local={local}
          size={BODY}
          color={GRAY_80}
          weight={400}
          rise={14}
          // the one line that enters from the RIGHT — everything travelling the
          // same way is its own kind of flatness, and the caption is the natural
          // place to answer the number rather than follow it
          axis="left"
          base={2.4}
          tracking={TIGHT}
          seed="stat"
        />
      </AbsoluteFill>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// 6 — the CTA. The real command, typed into a well: `npx neon@latest init`
// authenticates, provisions and wires the editor's MCP in one go, which is what
// the site means by "integrate with a single command".
// ===========================================================================
const COMMAND = "npx neon@latest init";

const CmdScene: React.FC = () => {
  const local = useCurrentFrame();

  const typed = Math.round(
    interpolate(local, [10, 40], [0, COMMAND.length], {
      ...CLAMP,
      easing: Easing.out(Easing.quad),
    }),
  );
  const caret = local > 8 && Math.floor(local / 8) % 2 === 0 ? 1 : 0.15;

  return (
    <AbsoluteFill style={{ background: BLACK }}>
      <Cam local={local} dwell={S_CMD} depth={1} amount={0.028}>
        <AbsoluteFill style={{ opacity: 0.1 }}>
          <NeonAurora
            speed={0.7}
            density={0.14}
            intensity={0.8}
            blur={0.95}
            glare={0.08}
            flare={0.2}
            whiteFlare={0}
            thickness={0.18}
            timeOffset={auroraClock(START_CMD)}
          />
        </AbsoluteFill>
      </Cam>
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 30,
        }}
      >
        <div
          style={{
            ...wellStyle,
            padding: "20px 28px",
            display: "flex",
            alignItems: "center",
            gap: 12,
            opacity: fadeIn(local, 2, 10),
            // the well is a text container — X only
            transform: `translateX(${travel(local, 2, -20, 10)}px)`,
          }}
        >
          <span style={{ fontFamily: MONO, fontSize: 26, color: GREEN }}>$</span>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 26,
              color: WHITE,
              letterSpacing: TIGHT,
              whiteSpace: "pre",
            }}
          >
            {COMMAND.slice(0, typed)}
          </span>
          <span
            style={{
              width: 11,
              height: 26,
              background: GREEN,
              opacity: caret,
              display: "inline-block",
            }}
          />
        </div>
        <div style={{ width: 760, textAlign: "center" }}>
          <Words
            text="Integrate with a single command and the LLM does the hard work"
            at={26}
            local={local}
            size={BODY_SM}
            color={GRAY_80}
            weight={400}
            rise={14}
            base={2}
            lineHeight={1.45}
            tracking={TIGHT}
            seed="cta"
          />
        </div>
      </AbsoluteFill>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// 7 — the outro, the inherited introducing-remocn gesture (as in sponsor-reui
// and sponsor-21st): a smoke ring blooms, the R mark draws itself on, "emocn"
// slides out from behind its own clip to assemble Remocn, then the real Neon
// lockup slides in from the side. Remocn ✕ NEON.
//
// The reveal is driven by transform and clip-path, never by animating wrapper
// widths — growing a width re-lays-out the row every frame and drags the
// wordmark across fractional pixels, which measured as the jerkiest passage in
// the cut it was first written for.
// ===========================================================================
const MARK_VIEWBOX = "0 0 124.06 134.26";
const MARK_RATIO = 124.06 / 134.26;
const MARK_PATH =
  "M 0.01 0.81 C 0.01 1.73, 0.36 2.79, 1.09 4.13 C 4.91 11.04, 13.45 17.16, 21.7 18.9 C 22.94 19.16, 23.18 19.16, 51.39 19.27 C 76.07 19.36, 80.02 19.4, 81.32 19.57 C 89.89 20.69, 96.2 24.68, 99.38 31.01 C 103.19 38.56, 102.53 50.1, 97.91 57.07 C 94.66 61.96, 89.68 64.99, 83.26 66 C 82.81 66.07, 70.18 66.83, 55.2 67.69 C 24.82 69.43, 27.03 69.23, 24.18 70.4 C 19.9 72.15, 14.84 75.7, 10.65 79.89 C 4.86 85.68, 1.3 91.91, 0.25 98.13 C 0.12 98.85, 0.08 103.13, 0.04 116.66 L 0 134.26 9.5 134.26 L 19 134.26 19.05 119.41 C 19.1 103.27, 19.08 103.82, 19.82 101.04 C 21.79 93.65, 27.86 88.75, 36.45 87.63 C 37.23 87.53, 39.41 87.5, 43.57 87.53 C 50.12 87.59, 50.75 87.65, 53.22 88.45 C 56.61 89.56, 59.67 91.86, 62.02 95.07 C 62.52 95.76, 69.35 103.85, 77.2 113.07 C 85.04 122.28, 91.63 130.04, 91.85 130.32 C 92.07 130.59, 92.5 131.34, 92.82 131.97 C 93.52 133.35, 94.11 133.93, 95.06 134.13 C 95.5 134.23, 98.97 134.26, 106.36 134.23 L 117.01 134.19 100.82 113.07 C 91.91 101.45, 84.52 91.78, 84.39 91.57 C 83.36 89.89, 83.66 87.53, 85.09 86 C 85.79 85.25, 86.36 84.94, 88.07 84.38 C 96.18 81.72, 104.15 76.62, 109.97 70.36 C 120.59 58.93, 124.06 44.32, 119.44 30.43 C 114.59 15.81, 101.93 4.02, 87.64 0.83 C 83.93 0.01, 88.09 0.08, 41.85 0.04 L 0.01 0 0.01 0.81 Z";

const RemocnMark: React.FC<{ size: number; draw?: number; fill?: number }> = ({
  size,
  draw = 1,
  fill = 1,
}) => (
  <svg
    viewBox={MARK_VIEWBOX}
    width={size * MARK_RATIO}
    height={size}
    style={{ display: "block", color: WHITE, overflow: "visible" }}
  >
    <path
      d={MARK_PATH}
      pathLength={1}
      fill="currentColor"
      fillOpacity={fill}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinejoin="round"
      strokeDasharray={1}
      strokeDashoffset={1 - draw}
    />
  </svg>
);

const WORD_TAIL = "emocn";
const WORD_SIZE = 84;
const WORD_TRACKING = -0.02;
const MARK_SIZE = 60;

/**
 * The partner half — the real Neon lockup, at its own aspect.
 *
 * `NEON_H` is the height of Neon's SYMBOL, which is what `NeonLockup`'s `size`
 * means, and it is pinned to `MARK_SIZE` so the two logos stand exactly as tall
 * as each other: Neon's symbol and Remocn's R are both 60px, so the two lockups
 * occupy the same vertical block.
 *
 * Note their letters do NOT come out the same size, and must not be made to.
 * Measured off the official asset (viewBox 157×45): the symbol is 44 units tall
 * while `NEON` spans y 9.068→35.704, i.e. 26.64 — so Neon's caps are **0.605 ×
 * the symbol height**, here 36px. Remocn's tail is lowercase, x-height ≈ 0.52em
 * of 84px ≈ 44px. Matching the letter heights instead would mean scaling Neon's
 * symbol to ~73px, taller than Remocn's R, and their guidelines forbid
 * reconfiguring the logo's proportions to suit a layout.
 */
const NEON_H = MARK_SIZE;
const NEON_W = NEON_H * (100 / 28);
/** the clip box the partner group slides out of — just clears the lockup */
const T_LOCKUP_H = NEON_H + 4;
const T_GAP = 22;
const T_LEAD = 30;
const T_CROSS = 22;
const T_TRAIL = 16;
const T_GROUP_W = T_LEAD + T_CROSS + T_GAP + NEON_W + T_TRAIL;

const measureTail = (): number => {
  const fallback = WORD_TAIL.length * WORD_SIZE * 0.55;
  if (typeof document === "undefined") return fallback;
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return fallback;
  ctx.font = `500 ${WORD_SIZE}px ${SANS}`;
  return (
    ctx.measureText(WORD_TAIL).width +
    WORD_TAIL.length * WORD_TRACKING * WORD_SIZE +
    2
  );
};

const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tailWidth = React.useMemo(measureTail, []);

  const ringRadius = interpolate(frame, [6, 56], [0.03, 0.19], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const markDraw = interpolate(frame, [24, 58], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });
  const markFill = interpolate(frame, [50, 68], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const markSettle = spring({
    frame: frame - 24,
    fps,
    config: { damping: 16, stiffness: 90, mass: 0.9 },
  });
  const markScale = interpolate(markSettle, [0, 1], [0.92, 1]);
  const slideIn = Math.min(
    1,
    spring({
      frame: frame - 70,
      fps,
      config: { damping: 18, stiffness: 90, mass: 1 },
    }),
  );
  const brandSlide = Math.min(
    1,
    spring({
      frame: frame - 108,
      fps,
      config: { damping: 18, stiffness: 88, mass: 1 },
    }),
  );

  const tailHidden = (1 - slideIn) * tailWidth;
  const brandHidden = (1 - brandSlide) * T_GROUP_W;
  const recenter = (tailHidden + brandHidden) / 2;

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        background: BLACK,
      }}
    >
      <AbsoluteFill style={{ opacity: 0.7 }}>
        {/* the ring recoloured into Neon's family — deep green to mid green */}
        <ShaderSmokeRing
          speed={0.8}
          colorBack={BLACK}
          colors={["#0b4c43", "#2f8f6b"]}
          radius={ringRadius}
          thickness={0.4}
          scale={0.85}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(120% 120% at 50% 46%, rgba(12,13,13,0.3) 0%, rgba(12,13,13,0.74) 100%)",
        }}
      />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `translate(${recenter}px, 0)`,
          willChange: "transform",
        }}
      >
        <div
          style={{ display: "flex", alignItems: "flex-end", position: "relative" }}
        >
          <div
            style={{
              transform: `scale(${markScale})`,
              transformOrigin: "50% 100%",
              marginBottom: Math.round(WORD_SIZE * 0.115),
            }}
          >
            <RemocnMark size={MARK_SIZE} draw={markDraw} fill={markFill} />
          </div>
          <div
            style={{
              position: "relative",
              overflow: "hidden",
              width: tailWidth,
              height: WORD_SIZE,
            }}
          >
            <span
              style={{
                position: "absolute",
                right: 0,
                top: 0,
                whiteSpace: "nowrap",
                lineHeight: 1,
                fontFamily: SANS,
                fontWeight: 500,
                fontSize: WORD_SIZE,
                letterSpacing: `${WORD_TRACKING}em`,
                color: WHITE,
                transform: `translateX(${-tailHidden}px)`,
                willChange: "transform",
              }}
            >
              {WORD_TAIL}
            </span>
          </div>
        </div>
        <div
          style={{
            overflow: "hidden",
            width: T_GROUP_W,
            clipPath: `inset(0 ${(1 - brandSlide) * 100}% 0 0)`,
            height: T_LOCKUP_H,
            display: "flex",
            alignItems: "center",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: T_GAP,
              paddingLeft: T_LEAD,
              whiteSpace: "nowrap",
              transform: `translateX(${(1 - brandSlide) * 26}px)`,
              willChange: "transform",
              opacity: interpolate(brandSlide, [0, 0.35], [0, 1], CLAMP),
            }}
          >
            <span
              style={{
                fontFamily: SANS,
                fontWeight: 400,
                fontSize: 30,
                color: GRAY_50,
              }}
            >
              ✕
            </span>
            <NeonLockup size={NEON_H} />
          </div>
        </div>
      </div>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// Composition. Seven scenes, five boundaries carried by Neon's own wipes plus
// one lift, and three hard cuts inside the beats scene.
// ===========================================================================
export const SponsorNeonDemo: React.FC = () => (
  <AbsoluteFill
    style={{
      background: BLACK,
      // the remocn text primitives resolve their face through this var
      ["--font-geist-sans" as string]: SANS,
    }}
  >
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={S_HOOK}>
        <HookScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={auroraSweep({ from: "left" })}
        timing={linearTiming({ durationInFrames: T_AURORA })}
      />

      <TransitionSeries.Sequence durationInFrames={S_REVEAL}>
        <RevealScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={lift({ px: 44 })}
        timing={linearTiming({ durationInFrames: T_LIFT })}
      />

      <TransitionSeries.Sequence durationInFrames={S_HEAD}>
        <HeadScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={dotWipe({ angle: 108, pitch: 22 })}
        timing={linearTiming({ durationInFrames: T_DOTS })}
      />

      <TransitionSeries.Sequence durationInFrames={S_BEATS}>
        <BeatsScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={auroraSweep({ from: "right" })}
        timing={linearTiming({ durationInFrames: T_AURORA_2 })}
      />

      <TransitionSeries.Sequence durationInFrames={S_COUNT}>
        <CountScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={lift({ px: -40 })}
        timing={linearTiming({ durationInFrames: T_LIFT_S })}
      />

      <TransitionSeries.Sequence durationInFrames={S_CMD}>
        <CmdScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={dotWipe({ angle: 296, pitch: 26 })}
        timing={linearTiming({ durationInFrames: T_DOTS_S })}
      />

      <TransitionSeries.Sequence durationInFrames={S_OUTRO}>
        <OutroScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
