import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  useCurrentFrame,
} from "remotion";

import {
  TransitionRail,
  type RailSceneDef,
  type RailTransition,
} from "@/components/remocn/transition-rail";
import {
  SpringSettleItem,
  SPRING_SETTLE_DEFAULTS,
} from "@/components/remocn/spring-settle";
import { SLIDE_SWAP_DEFAULTS } from "@/components/remocn/slide-swap";

import {
  ByAnthropic,
  ClaudeGlyph,
  ClaudeSpark,
  CLAUDE_GLYPHS,
  WordmarkSpark,
  WORDMARK_SPARK_BOX,
  WORDMARK_VB_H,
  WORDMARK_VB_W,
} from "./logo";
import {
  BLACK,
  BODY_1,
  BODY_2,
  BODY_3,
  CHAR,
  CLAY,
  DISPLAY_2,
  FAINT,
  HAIRLINE,
  HAIRLINE_DARK,
  HEADLINE_1,
  HEADLINE_3,
  HEADLINE_4,
  HEADLINE_5,
  INK,
  INK_DARK,
  INK_SOFT,
  IVORY,
  LH_LOOSE,
  LH_NORMAL,
  LH_SNUG,
  LH_TIGHTER,
  MONO,
  MUTED,
  MUTED_DARK,
  OAT,
  OLIVE,
  PAPER,
  SANS,
  SERIF,
  useAnthropicFonts,
} from "./theme";
import {
  CLAMP,
  EXPO,
  FADE,
  SETTLE,
  SETTLE_MARK,
  SETTLE_SOFT,
  advanceWidth,
  camera,
  countUp,
  fadeIn,
  stagger,
} from "./motion";

// ---------------------------------------------------------------------------
// Introducing Claude Opus 5 — anthropic.com/news/claude-opus-5 (Jul 24, 2026)
//
// Brand is Claude's own, taken from its own sources and never redrawn:
//  · palette  — claude.com's live stylesheet (--color-clay #d97757, the
//               --color-gray-* ramp, --color-oat, --color-olive)
//  · type     — anthropicSans / anthropicSerif / anthropicMono, the exact
//               woff2 faces claude.com serves, at the site's own type scale
//  · marks    — the real Claude spark and the real ClaudeWordmark lockup
//
// Every scene boundary is a repo transition sequenced by transition-rail:
// slide-swap on x (A shoved LEFT, B springs in from the RIGHT), slide-swap on
// y (A shoved UP, B from the BOTTOM), and spring-settle (A shrinks as one
// group, one gap frame, B's items land from above-1 scale). Scenes never
// overlap and the stage colour is continuous, so the cut reads as one film.
// ---------------------------------------------------------------------------

const SETTLE_CFG = {
  ...SPRING_SETTLE_DEFAULTS,
  gapFrames: 1,
  enterScale: 1.24,
  enterFadeFrames: 5,
  enterStagger: 3,
  exitFrames: 6,
  exitScale: 0.84,
  exitPower: 5,
  bgFadeFrames: 4,
};

const SLIDE_CFG = {
  ...SLIDE_SWAP_DEFAULTS,
  slideFrames: 30,
  inDistance: 0.28,
  inDamping: 60,
  inStiffness: 300,
  inMass: 0.5,
  inFadeFrames: 20,
  outFrames: 20,
  outDistance: 0.1,
  outPower: 5,
};

const RAIL_CFG = { slide: SLIDE_CFG, settle: SETTLE_CFG };

/**
 * `lead` pre-rolls a scene's internal clock. A slide/rise boundary hands the
 * stage over with no overlap, so a scene whose first reveal starts at local 0
 * arrives EMPTY and rides in as a blank card — the exact slideshow feel this
 * cut is built to avoid. Leading the clock means the opening element is
 * already on screen and moving when the scene slides in; the rest of the
 * reveals still land on their spoken cues.
 */
type SceneProps = { start: number; dwell: number; lead?: number };

// Scene lengths deliberately never repeat — the rhythm has to breathe.
type SceneSpec = {
  name: string;
  bg: string;
  dwell: number;
  transition: RailTransition;
  /** frames of internal pre-roll, so a sliding scene never arrives blank */
  lead: number;
  render: (p: SceneProps) => React.ReactNode;
};

// ---------------------------------------------------------------------------
// Shared chrome
// ---------------------------------------------------------------------------

/**
 * The camera layer. A slow scale runs under every scene, split by depth so a
 * still frame still breathes; the 0.05deg rotation defeats the 1px row-snap
 * artefact text picks up under an animated scale.
 */
const Cam: React.FC<{
  local: number;
  dwell: number;
  depth?: 0 | 1 | 2;
  amount?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ local, dwell, depth = 1, amount = 0.03, children, style }) => (
  <AbsoluteFill
    style={{
      justifyContent: "center",
      alignItems: "center",
      scale: String(camera(local, dwell, depth, amount)),
      rotate: "0.05deg",
      willChange: "transform",
      ...style,
    }}
  >
    {children}
  </AbsoluteFill>
);

/** per-word reveal — opacity and travel on different curves and lengths */
const Words: React.FC<{
  text: string;
  f: number;
  at: number;
  base?: number;
  rise?: number;
  style?: React.CSSProperties;
  wordStyle?: (word: string, i: number) => React.CSSProperties;
}> = ({ text, f, at, base = 5, rise = 16, style, wordStyle }) => (
  <span style={style}>
    {text.split(" ").map((word, i) => {
      const t = at + stagger(i, base);
      return (
        <span
          key={`${word}-${i}`}
          style={{
            display: "inline-block",
            opacity: interpolate(f, [t, t + 7], [0, 1], {
              ...CLAMP,
              easing: FADE,
            }),
            translate: `0px ${interpolate(f, [t, t + 24], [rise, 0], {
              ...CLAMP,
              easing: EXPO,
            })}px`,
            willChange: "transform, opacity",
            ...wordStyle?.(word, i),
          }}
        >
          {word}
          {" "}
        </span>
      );
    })}
  </span>
);

/** a hairline that draws itself from the left */
const Rule: React.FC<{
  f: number;
  at: number;
  width: number | string;
  color: string;
  frames?: number;
  style?: React.CSSProperties;
}> = ({ f, at, width, color, frames = 26, style }) => (
  <div
    style={{
      width,
      height: 1,
      background: color,
      transformOrigin: "left center",
      scale: `${interpolate(f, [at, at + frames], [0, 1], {
        ...CLAMP,
        easing: EXPO,
      })} 1`,
      opacity: fadeIn(f, at, 5),
      ...style,
    }}
  />
);

// ---------------------------------------------------------------------------
// Frame 1 — the tradeoff
// ---------------------------------------------------------------------------

const HookScene: React.FC<SceneProps> = ({ start, dwell, lead = 0 }) => {
  const local = useCurrentFrame() - start;
  const f = local + lead;
  return (
    <Cam local={local} dwell={dwell} depth={1} amount={0.034}>
      <div style={{ width: 1120, textAlign: "center", whiteSpace: "nowrap" }}>
        {/* the two claims lift as one group when the third line lands —
            4 frames of counter-move first, so the move reads authored */}
        <div
          style={{
            translate: `0px ${interpolate(f, [64, 68, 94], [0, 5, -22], {
              ...CLAMP,
              easing: EXPO,
            })}px`,
            opacity: interpolate(f, [68, 90], [1, 0.5], {
              ...CLAMP,
              easing: FADE,
            }),
            willChange: "transform, opacity",
          }}
        >
          <Words
            text="Frontier intelligence"
            f={f}
            at={2}
            base={6}
            rise={20}
            style={{
              fontFamily: SERIF,
              fontWeight: 400,
              fontSize: DISPLAY_2,
              lineHeight: LH_TIGHTER,
              color: INK,
            }}
          />
          <div style={{ height: 14 }} />
          <Words
            text="Or a price you can run every day"
            f={f}
            at={32}
            base={3.4}
            rise={18}
            style={{
              fontFamily: SERIF,
              fontWeight: 400,
              fontSize: DISPLAY_2,
              lineHeight: LH_TIGHTER,
              color: INK_SOFT,
            }}
          />
        </div>

        <div
          style={{
            marginTop: 34,
            opacity: fadeIn(f, 74, 9),
            translate: `0px ${interpolate(f, [74, 100], [14, 0], {
              ...CLAMP,
              easing: SETTLE,
            })}px`,
            fontFamily: SANS,
            fontWeight: 400,
            fontSize: BODY_1,
            lineHeight: LH_LOOSE,
            color: MUTED,
            willChange: "transform, opacity",
          }}
        >
          Until today, you picked one
        </div>
      </div>
    </Cam>
  );
};

// ---------------------------------------------------------------------------
// Frame 2 — Claude Opus 5 (held after the lockup lands)
// ---------------------------------------------------------------------------

const LockupScene: React.FC<SceneProps> = ({ start, dwell, lead = 0 }) => {
  const local = useCurrentFrame() - start;
  const f = local + lead;
  return (
    <>
      {/* backdrop layer — the deepest camera depth, a clay bloom behind the mark */}
      <Cam local={local} dwell={dwell} depth={0} amount={0.03}>
        <div
          style={{
            width: 620,
            height: 620,
            borderRadius: 620,
            background:
              "radial-gradient(circle, rgba(217,119,87,0.20) 0%, rgba(217,119,87,0.05) 42%, rgba(217,119,87,0) 68%)",
            opacity: interpolate(f, [4, 46], [0, 1], {
              ...CLAMP,
              easing: FADE,
            }),
          }}
        />
      </Cam>

      <Cam local={local} dwell={dwell} depth={2} amount={0.03}>
        <div style={{ textAlign: "center" }}>
          {/* three properties, three curves: scale on the exponential, rotate
              on a springy settle, opacity on its own short ramp */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              scale: String(
                interpolate(f, [0, 30], [0.68, 1], { ...CLAMP, easing: EXPO }),
              ),
              rotate: `${interpolate(f, [0, 44], [-22, 0], {
                ...CLAMP,
                easing: SETTLE_MARK,
              })}deg`,
              opacity: fadeIn(f, 0, 8),
              willChange: "transform, opacity",
            }}
          >
            <ClaudeSpark size={132} color={CLAY} />
          </div>

          <SpringSettleItem
            index={1}
            style={{
              marginTop: 34,
              fontFamily: SERIF,
              fontWeight: 400,
              fontSize: DISPLAY_2,
              lineHeight: LH_TIGHTER,
              color: INK_DARK,
              display: "flex",
              justifyContent: "center",
              gap: 13,
            }}
          >
            <span
              style={{
                opacity: fadeIn(f, 38, 8),
                translate: `0px ${interpolate(f, [38, 66], [18, 0], {
                  ...CLAMP,
                  easing: EXPO,
                })}px`,
                willChange: "transform, opacity",
              }}
            >
              Claude
            </span>
            {/* follow-through: lands 6 frames later on a looser damping */}
            <span
              style={{
                opacity: fadeIn(f, 44, 9),
                translate: `0px ${interpolate(f, [44, 80], [18, 0], {
                  ...CLAMP,
                  easing: SETTLE_SOFT,
                })}px`,
                willChange: "transform, opacity",
              }}
            >
              Opus 5
            </span>
          </SpringSettleItem>
        </div>
      </Cam>
    </>
  );
};

// ---------------------------------------------------------------------------
// Frame 3 — half the price
// ---------------------------------------------------------------------------

const ClaimScene: React.FC<SceneProps> = ({ start, dwell, lead = 0 }) => {
  const local = useCurrentFrame() - start;
  const f = local + lead;
  return (
    <Cam local={local} dwell={dwell} depth={1} amount={0.028}>
      <div style={{ width: 712, whiteSpace: "nowrap" }}>
        <Words
          text="It comes close to the frontier"
          f={f}
          at={0}
          base={3.6}
          style={{
            fontFamily: SERIF,
            fontWeight: 400,
            fontSize: HEADLINE_1,
            lineHeight: LH_SNUG,
            color: INK,
          }}
        />
        <div style={{ height: 6 }} />
        <Words
          text="intelligence of Claude Fable 5"
          f={f}
          at={14}
          base={3.6}
          style={{
            fontFamily: SERIF,
            fontWeight: 400,
            fontSize: HEADLINE_1,
            lineHeight: LH_SNUG,
            color: INK,
          }}
        />
        <div style={{ height: 6 }} />
        <Words
          text="at half the price"
          f={f}
          at={40}
          base={4.6}
          rise={20}
          style={{
            fontFamily: SERIF,
            fontWeight: 400,
            fontSize: HEADLINE_1,
            lineHeight: LH_SNUG,
            color: INK,
          }}
          wordStyle={(word) =>
            word === "half" || word === "the" || word === "price"
              ? { color: CLAY }
              : {}
          }
        />

        <Rule
          f={f}
          at={70}
          width={520}
          color={HAIRLINE}
          style={{ marginTop: 30 }}
        />
        <div
          style={{
            marginTop: 18,
            opacity: fadeIn(f, 76, 10),
            translate: `0px ${interpolate(f, [76, 104], [10, 0], {
              ...CLAMP,
              easing: SETTLE,
            })}px`,
            fontFamily: SANS,
            fontWeight: 400,
            fontSize: BODY_3,
            lineHeight: LH_LOOSE,
            color: MUTED,
            willChange: "transform, opacity",
          }}
        >
          The new default model on Claude Max. The strongest model on Claude Pro
        </div>
      </div>
    </Cam>
  );
};

// ---------------------------------------------------------------------------
// Frame 4 — Frontier-Bench
// ---------------------------------------------------------------------------

const Bar: React.FC<{
  f: number;
  at: number;
  height: number;
  color: string;
  label: string;
  labelColor: string;
}> = ({ f, at, height, color, label, labelColor }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div
      style={{
        width: 74,
        height,
        background: color,
        borderRadius: 3,
        transformOrigin: "bottom center",
        scale: `1 ${interpolate(f, [at, at + 30], [0, 1], {
          ...CLAMP,
          easing: EXPO,
        })}`,
        opacity: fadeIn(f, at, 5),
        willChange: "transform, opacity",
      }}
    />
    {/* follow-through: the label trails its bar by 5 frames */}
    <div
      style={{
        marginTop: 14,
        opacity: fadeIn(f, at + 5, 9),
        translate: `0px ${interpolate(f, [at + 5, at + 34], [8, 0], {
          ...CLAMP,
          easing: SETTLE_SOFT,
        })}px`,
        fontFamily: SANS,
        fontWeight: 400,
        fontSize: BODY_3,
        color: labelColor,
        willChange: "transform, opacity",
      }}
    >
      {label}
    </div>
  </div>
);

const FrontierBenchScene: React.FC<SceneProps> = ({ start, dwell, lead = 0 }) => {
  const local = useCurrentFrame() - start;
  const f = local + lead;
  const mult = Math.round(countUp(f, 50, 2, 30));
  return (
    <Cam local={local} dwell={dwell} depth={1} amount={0.024}>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 46,
        }}
      >
        {/* left — the plot */}
        <div style={{ flex: "0 0 auto" }}>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 46,
              height: 268,
            }}
          >
            <Bar
              f={f}
              at={8}
              height={112}
              color={FAINT}
              label="Opus 4.8"
              labelColor={MUTED}
            />
            <Bar
              f={f}
              at={46}
              height={252}
              color={CLAY}
              label="Opus 5"
              labelColor={INK}
            />
          </div>
          <Rule f={f} at={0} width={240} color={HAIRLINE} style={{ marginTop: 14 }} />
          <div
            style={{
              marginTop: 14,
              opacity: fadeIn(f, 4, 10),
              fontFamily: MONO,
              fontWeight: 400,
              fontSize: BODY_3,
              color: MUTED,
            }}
          >
            Frontier-Bench v0.1. State of the art
          </div>
        </div>

        {/* right — the claim */}
        <div style={{ flex: "0 0 auto", width: 300, paddingBottom: 34 }}>
          <div
            style={{
              opacity: fadeIn(f, 50, 8),
              fontFamily: SANS,
              fontWeight: 400,
              fontSize: BODY_2,
              color: MUTED,
            }}
          >
            more than
          </div>
          <div
            style={{
              fontFamily: MONO,
              fontWeight: 400,
              fontSize: 96,
              lineHeight: 1,
              color: CLAY,
              opacity: fadeIn(f, 50, 8),
              translate: `0px ${interpolate(f, [50, 82], [16, 0], {
                ...CLAMP,
                easing: EXPO,
              })}px`,
              willChange: "transform, opacity",
            }}
          >
            {mult}×
          </div>
          <div
            style={{
              marginTop: 10,
              opacity: fadeIn(f, 60, 10),
              fontFamily: SERIF,
              fontWeight: 400,
              fontSize: HEADLINE_5,
              lineHeight: LH_NORMAL,
              color: INK,
            }}
          >
            Opus 4.8&rsquo;s performance
          </div>
          <div
            style={{
              marginTop: 22,
              display: "flex",
              alignItems: "center",
              gap: 10,
              opacity: fadeIn(f, 96, 10),
              translate: `0px ${interpolate(f, [96, 124], [10, 0], {
                ...CLAMP,
                easing: SETTLE,
              })}px`,
              willChange: "transform, opacity",
            }}
          >
            <span style={{ fontFamily: MONO, fontSize: BODY_2, color: OLIVE }}>
              ↓
            </span>
            <span
              style={{
                fontFamily: SANS,
                fontWeight: 400,
                fontSize: BODY_2,
                color: INK_SOFT,
              }}
            >
              at a lower cost per task
            </span>
          </div>
        </div>
      </div>
    </Cam>
  );
};

// ---------------------------------------------------------------------------
// Frame 5 — the board
// ---------------------------------------------------------------------------

const BOARD_ROWS: { name: string; ratio: string; rest: string; at: number }[] = [
  {
    name: "CursorBench 3.2",
    ratio: "0.5%",
    rest: "off Fable 5's peak — at half the cost per task",
    at: 0,
  },
  {
    name: "ARC-AGI 3",
    ratio: "3×",
    rest: "the score of the next-best model",
    at: 46,
  },
  {
    name: "Zapier AutomationBench",
    ratio: "1.5×",
    rest: "the pass rate, for the same cost per task",
    at: 90,
  },
  {
    name: "OSWorld 2.0",
    ratio: "⅓",
    rest: "of the cost — past Fable 5's best result",
    at: 134,
  },
];

const BoardScene: React.FC<SceneProps> = ({ start, dwell, lead = 0 }) => {
  const local = useCurrentFrame() - start;
  const f = local + lead;
  return (
    <Cam local={local} dwell={dwell} depth={2} amount={0.022}>
      <div style={{ width: 940 }}>
        {BOARD_ROWS.map((row, i) => (
          <div key={row.name}>
            <Rule f={f} at={row.at} width="100%" color={HAIRLINE} frames={30} />
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 20,
                padding: "20px 0 22px",
                opacity: fadeIn(f, row.at + 3, 9),
                translate: `${interpolate(
                  f,
                  [row.at + 3, row.at + 30],
                  [46, 0],
                  { ...CLAMP, easing: EXPO },
                )}px 0px`,
                willChange: "transform, opacity",
              }}
            >
              <div
                style={{
                  width: 300,
                  fontFamily: MONO,
                  fontWeight: 400,
                  fontSize: BODY_2,
                  color: MUTED,
                }}
              >
                {row.name}
              </div>
              {/* follow-through: the ratio trails its row by 5 frames on a
                  looser damping, so the child never shares the parent's curve */}
              <div
                style={{
                  fontFamily: SERIF,
                  fontWeight: 400,
                  fontSize: HEADLINE_4,
                  lineHeight: 1,
                  color: CLAY,
                  opacity: fadeIn(f, row.at + 8, 8),
                  translate: `0px ${interpolate(
                    f,
                    [row.at + 8, row.at + 40],
                    [10, 0],
                    { ...CLAMP, easing: SETTLE_SOFT },
                  )}px`,
                  willChange: "transform, opacity",
                }}
              >
                {row.ratio}
              </div>
              <div
                style={{
                  flex: 1,
                  fontFamily: SANS,
                  fontWeight: 400,
                  fontSize: BODY_2,
                  lineHeight: LH_NORMAL,
                  color: INK_SOFT,
                  opacity: fadeIn(f, row.at + 11, 10),
                }}
              >
                {row.rest}
              </div>
            </div>
            {i === BOARD_ROWS.length - 1 ? (
              <Rule
                f={f}
                at={row.at + 6}
                width="100%"
                color={HAIRLINE}
                frames={30}
              />
            ) : null}
          </div>
        ))}
      </div>
    </Cam>
  );
};

// ---------------------------------------------------------------------------
// Frame 6 — it checks its own work
// ---------------------------------------------------------------------------

const STEPS: { text: string; at: number }[] = [
  { text: "wrote its own computer-vision pipeline", at: 42 },
  { text: "pulled the geometry from raw pixels", at: 76 },
  { text: "reconstructed the full machine part", at: 108 },
];

const MechanismScene: React.FC<SceneProps> = ({ start, dwell, lead = 0 }) => {
  const local = useCurrentFrame() - start;
  const f = local + lead;
  const ask = "Rebuild this part in FreeCAD";
  const typed = ask.slice(
    0,
    Math.round(
      interpolate(f, [2, 26], [0, ask.length], { ...CLAMP, easing: EXPO }),
    ),
  );
  const caretOn = f < 30 && Math.floor(f / 8) % 2 === 0;

  return (
    <Cam
      local={local}
      dwell={dwell}
      depth={2}
      amount={0.02}
      style={{ alignItems: "flex-start", paddingLeft: 210 }}
    >
      <div style={{ width: 820 }}>
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 400,
            fontSize: HEADLINE_5,
            color: INK_DARK,
            opacity: fadeIn(f, 2, 6),
          }}
        >
          <span style={{ color: CLAY }}>❯ </span>
          {typed}
          <span style={{ opacity: caretOn ? 1 : 0, color: CLAY }}>▌</span>
        </div>

        <div
          style={{
            marginTop: 12,
            opacity: fadeIn(f, 24, 10),
            translate: `0px ${interpolate(f, [24, 50], [8, 0], {
              ...CLAMP,
              easing: SETTLE,
            })}px`,
            fontFamily: SANS,
            fontWeight: 400,
            fontSize: BODY_3,
            color: MUTED_DARK,
            willChange: "transform, opacity",
          }}
        >
          no direct view of the drawing
        </div>

        <Rule
          f={f}
          at={34}
          width={640}
          color={HAIRLINE_DARK}
          style={{ marginTop: 26 }}
        />

        <div style={{ marginTop: 22 }}>
          {STEPS.map((step) => (
            <div
              key={step.text}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "9px 0",
                opacity: fadeIn(f, step.at, 8),
                translate: `${interpolate(f, [step.at, step.at + 26], [26, 0], {
                  ...CLAMP,
                  easing: EXPO,
                })}px 0px`,
                willChange: "transform, opacity",
              }}
            >
              {/* the check follows the row through, on its own curve */}
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: BODY_2,
                  color: OLIVE,
                  opacity: fadeIn(f, step.at + 14, 7),
                  scale: String(
                    interpolate(f, [step.at + 14, step.at + 38], [0.6, 1], {
                      ...CLAMP,
                      easing: SETTLE_MARK,
                    }),
                  ),
                  willChange: "transform, opacity",
                }}
              >
                ✓
              </span>
              <span
                style={{
                  fontFamily: MONO,
                  fontWeight: 400,
                  fontSize: BODY_1,
                  color: INK_DARK,
                }}
              >
                {step.text}
              </span>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 36,
            whiteSpace: "nowrap",
            opacity: fadeIn(f, 142, 10),
            translate: `0px ${interpolate(f, [142, 176], [16, 0], {
              ...CLAMP,
              easing: EXPO,
            })}px`,
            fontFamily: SERIF,
            fontWeight: 400,
            fontSize: HEADLINE_4,
            lineHeight: LH_SNUG,
            color: INK_DARK,
            willChange: "transform, opacity",
          }}
        >
          No competing model solved it in five attempts
        </div>
      </div>
    </Cam>
  );
};

// ---------------------------------------------------------------------------
// Frame 7 — the way a developer would
// ---------------------------------------------------------------------------

const QuoteScene: React.FC<SceneProps> = ({ start, dwell, lead = 0 }) => {
  const local = useCurrentFrame() - start;
  const f = local + lead;
  return (
    <Cam
      local={local}
      dwell={dwell}
      depth={2}
      amount={0.02}
      style={{ alignItems: "flex-start", paddingLeft: 150 }}
    >
      <div style={{ width: 860 }}>
        <Rule f={f} at={0} width={92} color={CLAY} frames={22} />
        <div style={{ height: 34 }} />
        <div
          style={{
            fontFamily: SERIF,
            fontWeight: 400,
            fontSize: HEADLINE_3,
            lineHeight: LH_SNUG,
            color: INK_DARK,
            opacity: fadeIn(f, 4, 9),
            translate: `0px ${interpolate(f, [4, 38], [18, 0], {
              ...CLAMP,
              easing: EXPO,
            })}px`,
            willChange: "transform, opacity",
          }}
        >
          “It checks its own work the way a real frontend developer would
        </div>
        <div
          style={{
            marginTop: 16,
            fontFamily: SERIF,
            fontWeight: 400,
            fontSize: HEADLINE_3,
            lineHeight: LH_SNUG,
            color: MUTED_DARK,
            opacity: fadeIn(f, 50, 10),
            translate: `0px ${interpolate(f, [50, 88], [18, 0], {
              ...CLAMP,
              easing: SETTLE_SOFT,
            })}px`,
            willChange: "transform, opacity",
          }}
        >
          It caught an off-screen checkout button — and fixed it before handing
          the work back”
        </div>
        <div
          style={{
            marginTop: 30,
            opacity: fadeIn(f, 92, 12),
            fontFamily: SANS,
            fontWeight: 400,
            fontSize: BODY_3,
            color: MUTED_DARK,
          }}
        >
          AJ Orbach · Co-Founder and CEO, Framer
        </div>
      </div>
    </Cam>
  );
};

// ---------------------------------------------------------------------------
// Frame 8 — cheaper to run
// ---------------------------------------------------------------------------

const Counter: React.FC<{
  f: number;
  at: number;
  value: string;
  label: string;
  color: string;
  /** the fraction glyph draws small for its point size — bump it optically */
  size?: number;
}> = ({ f, at, value, label, color, size = 68 }) => (
  <div style={{ flex: 1 }}>
    <div
      style={{
        fontFamily: MONO,
        fontWeight: 400,
        fontSize: size,
        lineHeight: 1,
        color,
        opacity: fadeIn(f, at, 7),
        translate: `0px ${interpolate(f, [at, at + 30], [18, 0], {
          ...CLAMP,
          easing: EXPO,
        })}px`,
        willChange: "transform, opacity",
      }}
    >
      {value}
    </div>
    <div
      style={{
        marginTop: 14,
        maxWidth: 210,
        fontFamily: SANS,
        fontWeight: 400,
        fontSize: BODY_3,
        lineHeight: LH_LOOSE,
        color: INK_SOFT,
        opacity: fadeIn(f, at + 6, 10),
        translate: `0px ${interpolate(f, [at + 6, at + 40], [8, 0], {
          ...CLAMP,
          easing: SETTLE_SOFT,
        })}px`,
        willChange: "transform, opacity",
      }}
    >
      {label}
    </div>
  </div>
);

const EfficiencyScene: React.FC<SceneProps> = ({ start, dwell, lead = 0 }) => {
  const local = useCurrentFrame() - start;
  const f = local + lead;
  const pts = Math.round(countUp(f, 2, 9, 28));
  const pct = Math.round(countUp(f, 70, 60, 32));
  return (
    <Cam local={local} dwell={dwell} depth={1} amount={0.026}>
      <div style={{ width: 860 }}>
        <SpringSettleItem index={0} style={{ display: "flex", gap: 36 }}>
          <Counter
            f={f}
            at={2}
            value={`${pts}`}
            label="points more accurate"
            color={INK}
          />
          <Counter
            f={f}
            at={38}
            value="⅓"
            label="fewer turns and tool calls"
            color={INK}
          />
          <Counter
            f={f}
            at={70}
            value={`${pct}%`}
            label="less time to an answer"
            color={CLAY}
          />
        </SpringSettleItem>

        <Rule
          f={f}
          at={100}
          width="100%"
          color="rgba(20,20,19,0.14)"
          style={{ marginTop: 44 }}
        />
        <div
          style={{
            marginTop: 18,
            display: "flex",
            justifyContent: "space-between",
            opacity: fadeIn(f, 106, 12),
            translate: `0px ${interpolate(f, [106, 138], [10, 0], {
              ...CLAMP,
              easing: SETTLE,
            })}px`,
            fontFamily: SANS,
            fontWeight: 400,
            fontSize: BODY_3,
            color: MUTED,
            willChange: "transform, opacity",
          }}
        >
          <span>Citadel, on their hardest financial-modelling tasks</span>
          <span>26% fewer tokens at max reasoning — LexisNexis</span>
        </div>
      </div>
    </Cam>
  );
};

// ---------------------------------------------------------------------------
// Frame 9 — the most aligned model (held)
// ---------------------------------------------------------------------------

const AlignmentScene: React.FC<SceneProps> = ({ start, dwell, lead = 0 }) => {
  const local = useCurrentFrame() - start;
  const f = local + lead;
  return (
    <Cam local={local} dwell={dwell} depth={1} amount={0.022}>
      <div style={{ width: 900, textAlign: "center" }}>
        <Words
          text="The most aligned model to date"
          f={f}
          at={0}
          base={4}
          rise={18}
          style={{
            fontFamily: SERIF,
            fontWeight: 400,
            fontSize: HEADLINE_1,
            lineHeight: LH_SNUG,
            color: INK,
          }}
        />
        <div
          style={{
            marginTop: 26,
            opacity: fadeIn(f, 44, 10),
            translate: `0px ${interpolate(f, [44, 76], [12, 0], {
              ...CLAMP,
              easing: SETTLE,
            })}px`,
            fontFamily: SANS,
            fontWeight: 400,
            fontSize: BODY_1,
            lineHeight: LH_LOOSE,
            color: MUTED,
            willChange: "transform, opacity",
          }}
        >
          <span style={{ fontFamily: MONO, color: INK }}>2.3</span> on overall
          misaligned behaviour — the lowest of any recent model
        </div>
      </div>
    </Cam>
  );
};

// ---------------------------------------------------------------------------
// Frame 10 — the price
// ---------------------------------------------------------------------------

const Price: React.FC<{
  f: number;
  at: number;
  amount: string;
  label: string;
}> = ({ f, at, amount, label }) => (
  <div style={{ flex: 1 }}>
    <div
      style={{
        fontFamily: MONO,
        fontWeight: 400,
        fontSize: 88,
        lineHeight: 1,
        color: INK_DARK,
        opacity: fadeIn(f, at, 6),
        translate: `0px ${interpolate(f, [at, at + 28], [22, 0], {
          ...CLAMP,
          easing: EXPO,
        })}px`,
        willChange: "transform, opacity",
      }}
    >
      {amount}
    </div>
    <div
      style={{
        marginTop: 12,
        fontFamily: SANS,
        fontWeight: 400,
        fontSize: BODY_3,
        color: MUTED_DARK,
        opacity: fadeIn(f, at + 7, 10),
        translate: `0px ${interpolate(f, [at + 7, at + 38], [8, 0], {
          ...CLAMP,
          easing: SETTLE_SOFT,
        })}px`,
        willChange: "transform, opacity",
      }}
    >
      {label}
    </div>
  </div>
);

const PriceScene: React.FC<SceneProps> = ({ start, dwell, lead = 0 }) => {
  const local = useCurrentFrame() - start;
  const f = local + lead;
  return (
    <Cam local={local} dwell={dwell} depth={1} amount={0.024}>
      <div style={{ width: 620 }}>
        {/* the pair anticipates 4 frames down, then lifts to make room */}
        <div
          style={{
            display: "flex",
            gap: 46,
            translate: `0px ${interpolate(f, [64, 68, 96], [0, 4, -14], {
              ...CLAMP,
              easing: EXPO,
            })}px`,
            willChange: "transform",
          }}
        >
          <Price
            f={f}
            at={2}
            amount="$5"
            label="per million input tokens"
          />
          <Price
            f={f}
            at={32}
            amount="$25"
            label="per million output tokens"
          />
        </div>

        <div
          style={{
            marginTop: 30,
            opacity: fadeIn(f, 70, 10),
            fontFamily: SERIF,
            fontWeight: 400,
            fontSize: HEADLINE_5,
            color: INK_DARK,
          }}
        >
          The same price as Opus 4.8.
        </div>

        <Rule
          f={f}
          at={98}
          width={520}
          color={HAIRLINE_DARK}
          style={{ marginTop: 30 }}
        />
        <div
          style={{
            marginTop: 20,
            display: "flex",
            alignItems: "baseline",
            gap: 16,
            opacity: fadeIn(f, 104, 10),
            translate: `0px ${interpolate(f, [104, 136], [12, 0], {
              ...CLAMP,
              easing: SETTLE,
            })}px`,
            willChange: "transform, opacity",
          }}
        >
          <span
            style={{
              fontFamily: MONO,
              fontWeight: 400,
              fontSize: HEADLINE_5,
              color: CLAY,
            }}
          >
            claude-opus-5
          </span>
          <span
            style={{
              fontFamily: SANS,
              fontWeight: 400,
              fontSize: BODY_3,
              color: MUTED_DARK,
            }}
          >
            on the Claude API
          </span>
        </div>
      </div>
    </Cam>
  );
};

// ---------------------------------------------------------------------------
// Frame 11 — the end card, and the exit that eats it
// ---------------------------------------------------------------------------

// Lockup geometry. Everything is absolutely positioned off the wordmark's own
// 573×125 viewBox so the card is pixel-identical to the flat `ClaudeWordmark`
// while every glyph stays independently animatable.
const LOCK_W = 330;
const UNIT = LOCK_W / WORDMARK_VB_W;
const LOCK_H = WORDMARK_VB_H * UNIT;
const SPARK_W = (WORDMARK_SPARK_BOX.x1 - WORDMARK_SPARK_BOX.x0) * UNIT;
// the padded, rotation-safe box the mark is actually drawn into
const SPARK_BOX = (WORDMARK_SPARK_BOX.x1 - WORDMARK_SPARK_BOX.x0 + 52 * 2) * UNIT;
const OPUS_TEXT = "Opus 5";
const OPUS_SIZE = 62;
const OPUS_GAP = 26;
const OPUS_TOP = 3;

// exit beats (scene clock, f = local + lead). Deliberately tight — the whole
// exit runs in ~2.7s, and the eat itself is 48 frames for 11 glyphs.
const HOLD_END = 112; // the card has read; the spark starts to wind up
const EAT_0 = 119; // …dips left, then launches
const EAT_1 = 167; // …the last glyph is gone
const EXIT_1 = 191; // …and keeps going off-scene, blurring out as it flies
/** viewBox units of headroom around the spark so spinning never crops it */
const SPARK_PAD = 52;

const OutroScene: React.FC<SceneProps> = ({ start, dwell, lead = 0 }) => {
  const local = useCurrentFrame() - start;
  const f = local + lead;

  // glyph slots, left→right, in container px. "Claude" comes from the real
  // wordmark paths; "Opus 5" is the same face as live text, positioned at its
  // kerned offsets so splitting it costs nothing visually.
  const slots = React.useMemo(() => {
    const out: {
      key: string;
      left: number;
      width: number;
      /** frame this glyph enters on; the wordmark rides in with the slide */
      enterAt: number | null;
      node: React.ReactNode;
    }[] = [];
    CLAUDE_GLYPHS.forEach((g) => {
      out.push({
        key: `c-${g.ch}`,
        left: g.x0 * UNIT,
        width: (g.x1 - g.x0) * UNIT,
        enterAt: null,
        node: <ClaudeGlyph glyph={g} unit={UNIT} color={INK_DARK} />,
      });
    });
    const opusLeft = LOCK_W + OPUS_GAP;
    OPUS_TEXT.split("").forEach((ch, i) => {
      if (ch === " ") return;
      const before = advanceWidth(OPUS_TEXT.slice(0, i), OPUS_SIZE, SERIF);
      const w = advanceWidth(ch, OPUS_SIZE, SERIF);
      out.push({
        key: `o-${i}`,
        left: opusLeft + before,
        width: w,
        enterAt: 44 + stagger(i, 2.4),
        node: (
          <div
            style={{
              fontFamily: SERIF,
              fontWeight: 400,
              fontSize: OPUS_SIZE,
              lineHeight: 1,
              color: INK_DARK,
              paddingTop: OPUS_TOP,
            }}
          >
            {ch}
          </div>
        ),
      });
    });
    return out;
  }, []);

  const totalW = LOCK_W + OPUS_GAP + advanceWidth(OPUS_TEXT, OPUS_SIZE, SERIF);
  const sparkHome = WORDMARK_SPARK_BOX.x0 * UNIT + SPARK_W / 2;
  const eatDist = totalW + 26 - sparkHome;

  // The spark's travel never stops: a short counter-move to wind up, an
  // accelerating sweep that eats the line, and then a continuing acceleration
  // straight off-scene. The eat curve ends with its slope still high so the
  // hand-off into the exit reads as one unbroken move, not a stop and a start.
  const sparkCx =
    sparkHome +
    interpolate(f, [HOLD_END, EAT_0], [0, -16], {
      ...CLAMP,
      easing: Easing.out(Easing.quad),
    }) +
    interpolate(f, [EAT_0, EAT_1], [0, eatDist], {
      ...CLAMP,
      easing: Easing.bezier(0.3, 0, 0.86, 0.82),
    }) +
    interpolate(f, [EAT_1, EXIT_1], [0, 560], {
      ...CLAMP,
      easing: Easing.in(Easing.cubic),
    });

  // It leaves by dissolving into its own speed — blur and opacity on separate
  // curves and separate lengths, so it smears out rather than simply fading.
  const exitBlur = interpolate(f, [EAT_1 + 2, EXIT_1], [0, 26], {
    ...CLAMP,
    easing: Easing.in(Easing.cubic),
  });
  const exitFade = interpolate(f, [EAT_1 + 6, EXIT_1 - 2], [1, 0], {
    ...CLAMP,
    easing: Easing.in(Easing.quad),
  });

  // Each glyph's fate is driven by the spark's POSITION, not by a frame — so
  // the bite always lands exactly as the mark sweeps over it, whatever the
  // travel curve does.
  const biteOf = (left: number, width: number) =>
    interpolate(sparkCx, [left - SPARK_W * 0.42, left + width * 0.45], [0, 1], CLAMP);

  const eaten =
    slots.reduce((acc, s) => acc + biteOf(s.left, s.width), 0) / slots.length;

  // ONE constant rate, held from the launch to the last blurred frame — no
  // ramp, no whip. 28°/frame is ~13 frames per half-turn; it survives at that
  // speed because the mark has no rotational symmetry to alias against (its
  // rays sit 6–48° apart and one is markedly short, so the eye always has a
  // unique feature to track).
  const spin = interpolate(f, [EAT_0, EXIT_1], [0, (EXIT_1 - EAT_0) * 28], {
    ...CLAMP,
  });

  const byCx = totalW / 2;
  const byBite = interpolate(
    sparkCx,
    [byCx - SPARK_W * 0.9, byCx + 90],
    [0, 1],
    CLAMP,
  );

  return (
    <Cam local={local} dwell={dwell} depth={2} amount={0.018}>
      {/* the box spans lockup + signature so the card centres on the whole
          group, exactly as the flex column it replaced did */}
      <div
        style={{ position: "relative", width: totalW, height: LOCK_H + 34 + 13 }}
      >
        {slots.map((slot, i) => {
          const bite = biteOf(slot.left, slot.width);
          const cx = slot.left + slot.width / 2;
          // pulled into the mark, tumbling, shrinking to nothing at its centre
          const drag = Math.pow(bite, 1.35);
          const lift = (random(`opus5-eat-${i}`) - 0.5) * 26;
          // "Opus 5" lands a beat after the wordmark, each glyph on its own
          // slightly looser damping — the follow-through inside the lockup
          const enter = slot.enterAt;
          const enterOpacity = enter === null ? 1 : fadeIn(f, enter, 9);
          const enterDx =
            enter === null
              ? 0
              : interpolate(f, [enter, enter + 34], [-14, 0], {
                  ...CLAMP,
                  easing: SETTLE_SOFT,
                });
          return (
            <div
              key={slot.key}
              style={{
                position: "absolute",
                left: slot.left,
                top: 0,
                opacity: enterOpacity * interpolate(bite, [0, 0.82], [1, 0], CLAMP),
                translate: `${enterDx + (sparkCx - cx) * drag}px ${lift * drag}px`,
                scale: String(1 - 0.92 * Math.pow(bite, 1.15)),
                rotate: `${-78 * drag}deg`,
                willChange: "transform, opacity",
              }}
            >
              {slot.node}
            </div>
          );
        })}

        {/* the mark itself — spins up, feeds, and flies out blurring away.
            The box is padded and placed by its CENTRE so the spin is never
            cropped by its own viewport. */}
        <div
          style={{
            position: "absolute",
            left: sparkCx - SPARK_BOX / 2,
            top: LOCK_H / 2 - SPARK_BOX / 2,
            opacity: exitFade,
            filter: exitBlur > 0.05 ? `blur(${exitBlur}px)` : undefined,
            scale: String(1 + 0.2 * eaten),
            rotate: `${spin}deg`,
            willChange: "transform, opacity, filter",
          }}
        >
          <WordmarkSpark unit={UNIT} color={CLAY} pad={SPARK_PAD} />
        </div>

        {/* the signature sits on the line the availability claim used to hold,
            and is swallowed too as the mark sweeps past overhead */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: LOCK_H + 34,
            display: "flex",
            justifyContent: "center",
            opacity:
              fadeIn(f, 64, 16) * interpolate(byBite, [0, 0.8], [1, 0], CLAMP),
            translate: `${(sparkCx - byCx) * Math.pow(byBite, 1.4)}px ${
              interpolate(f, [64, 98], [8, 0], { ...CLAMP, easing: SETTLE }) -
              (LOCK_H / 2 + 34) * Math.pow(byBite, 1.4)
            }px`,
            scale: String(1 - 0.9 * byBite),
            willChange: "transform, opacity",
          }}
        >
          <ByAnthropic width={176} color={MUTED_DARK} />
        </div>
      </div>
    </Cam>
  );
};

// ---------------------------------------------------------------------------
// Frame 12 — the sting (post-credits)
// ---------------------------------------------------------------------------

/**
 * A post-credits scene, in the rail's own grammar. The settle boundary IS the
 * convention: the end card shrinks and fades away as one group, the stage
 * holds EMPTY across the gap, and the sting only arrives once the black has
 * read as an ending — 33 frames of nothing before a single line.
 *
 * Its entrance is deliberately unlike every other beat in the film: no travel,
 * no stagger, just a long fade against a hair of scale, so it reads as an
 * epilogue rather than the next shot. No camera move either — this card is
 * dead still.
 */
const StingScene: React.FC<SceneProps> = ({ start }) => {
  const f = useCurrentFrame() - start;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          fontFamily: SERIF,
          fontWeight: 400,
          fontSize: HEADLINE_3,
          lineHeight: LH_SNUG,
          color: INK_DARK,
          opacity: interpolate(f, [26, 46], [0, 1], {
            ...CLAMP,
            easing: FADE,
          }),
          scale: String(
            interpolate(f, [26, 62], [1.035, 1], { ...CLAMP, easing: SETTLE }),
          ),
          willChange: "transform, opacity",
        }}
      >
        Available today.
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// The rail
// ---------------------------------------------------------------------------

const SCENES: SceneSpec[] = [
  // Transition grammar per boundary. The rule that keeps the cut clean: a
  // slide/rise hands the stage over while the CONTENT is moving, so the rail
  // crossfades the stage colour across the slide window — beautiful between
  // two scenes in the same tonal world, muddy when a light stage dissolves
  // into a dark one. So every big tonal jump takes `settle`, whose colour
  // change happens inside the empty gap frame and lands instantly; the
  // lateral grammars ride the pairs that already share a tone.
  //
  // `lead` is the internal pre-roll: settle scales its items in, so it needs
  // none; a slide/rise scene pre-rolls so it never arrives as a blank card.
  { name: "hook", bg: PAPER, dwell: 105, transition: "settle", lead: 0, render: (p) => <HookScene {...p} /> },
  { name: "lockup", bg: BLACK, dwell: 120, transition: "settle", lead: 0, render: (p) => <LockupScene {...p} /> },
  { name: "claim", bg: IVORY, dwell: 110, transition: "settle", lead: 0, render: (p) => <ClaimScene {...p} /> },
  { name: "frontier-bench", bg: IVORY, dwell: 140, transition: "slide", lead: 16, render: (p) => <FrontierBenchScene {...p} /> },
  { name: "board", bg: PAPER, dwell: 190, transition: "slide", lead: 18, render: (p) => <BoardScene {...p} /> },
  { name: "mechanism", bg: CHAR, dwell: 185, transition: "settle", lead: 0, render: (p) => <MechanismScene {...p} /> },
  { name: "quote", bg: CHAR, dwell: 130, transition: "rise", lead: 20, render: (p) => <QuoteScene {...p} /> },
  { name: "efficiency", bg: OAT, dwell: 140, transition: "settle", lead: 0, render: (p) => <EfficiencyScene {...p} /> },
  { name: "alignment", bg: IVORY, dwell: 105, transition: "rise", lead: 12, render: (p) => <AlignmentScene {...p} /> },
  { name: "price", bg: BLACK, dwell: 140, transition: "settle", lead: 0, render: (p) => <PriceScene {...p} /> },
  { name: "outro", bg: BLACK, dwell: 180, transition: "slide", lead: 18, render: (p) => <OutroScene {...p} /> },
  // the sting: settle takes the end card away, the gap holds black, the line
  // arrives 26 frames later — the post-credits beat
  { name: "sting", bg: BLACK, dwell: 96, transition: "settle", lead: 0, render: (p) => <StingScene {...p} /> },
];

/**
 * The rail's slot for a scene is its dwell plus, when the NEXT scene enters via
 * settle, that grammar's empty gap frame. Mirrored here so each scene knows the
 * absolute frame it starts on (the rail doesn't wrap content in a Sequence, so
 * useCurrentFrame inside a scene is the global clock).
 */
const SLOT_LENGTHS = SCENES.map(
  (scene, i) =>
    scene.dwell +
    (SCENES[i + 1]?.transition === "settle" ? SETTLE_CFG.gapFrames : 0),
);

const STARTS = SLOT_LENGTHS.reduce<number[]>((acc, len, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + SLOT_LENGTHS[i - 1]);
  return acc;
}, []);

export const INTRODUCING_OPUS_5_DURATION = SLOT_LENGTHS.reduce(
  (a, b) => a + b,
  0,
);

/** the frame the spark bug joins the film — right after the lockup lands */
const BUG_FROM = STARTS[2];
/** …and clears before the end card, so the closing lockup owns the frame */
const BUG_UNTIL = STARTS[10];

const RAIL_SCENES: RailSceneDef[] = SCENES.map((scene, i) => ({
  name: scene.name,
  bg: scene.bg,
  durationInFrames: scene.dwell,
  transition: scene.transition,
  content: scene.render({
    start: STARTS[i],
    dwell: scene.dwell,
    lead: scene.lead,
  }),
}));

/**
 * Continuity layer — sits ABOVE the rail, so it never slides with a scene.
 * A constant vignette plus one small clay spark is what turns eleven shots
 * into one film rather than eleven slides.
 */
const FilmOverlay: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(120% 120% at 50% 46%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.13) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 56,
          bottom: 46,
          opacity:
            interpolate(f, [BUG_FROM, BUG_FROM + 24], [0, 0.42], CLAMP) *
            interpolate(f, [BUG_UNTIL - 30, BUG_UNTIL - 8], [1, 0], CLAMP),
        }}
      >
        <ClaudeSpark size={22} color={CLAY} />
      </div>
    </AbsoluteFill>
  );
};

export const IntroducingOpus5Demo: React.FC = () => {
  const fontsReady = useAnthropicFonts();
  if (!fontsReady) return <AbsoluteFill style={{ background: PAPER }} />;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <TransitionRail scenes={RAIL_SCENES} config={RAIL_CFG} />
      <FilmOverlay />
    </AbsoluteFill>
  );
};
