import React from "react";
import {
  AbsoluteFill,
  Easing,
  Loop,
  Sequence,
  interpolate,
  random,
  useCurrentFrame,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { RGBGlitchText } from "@/components/remocn/rgb-glitch-text";
import { SustainedGlitch } from "@/components/remocn/sustained-glitch";
import { glitchCut } from "@/components/remocn/glitch-cut";

// ENG-03 — Which glitch hits harder (REM-60). "Engagement bait", episode 3.
// The same wordmark, in the same place, for the same 84 frames, three times —
// only the corruption changes, because a comparison with any other variable
// is one the comments will (correctly) call rigged. A/B/C corner labels stay
// pinned in the top-left safe area so a screenshot is unambiguous.
//
// Structure note: options B and C are both canvas-capture components
// (sustained-glitch is a FILTER, glitch-cut is a PRESENTATION), and only one
// canvas capture may be mounted at a time — a transition overlapping the
// filter scene renders it black. So the three options are separated by HARD
// CUTS, which is also the right call for a comparison: identical joins.
export const ENG03_WHICH_GLITCH_DURATION = 330;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "700"],
});

const SANS_STACK = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;
const MONO_STACK = "ui-monospace, 'SF Mono', Menlo, monospace";

// Flat near-black under all three options. No shader, no drift: a moving
// background would contaminate the comparison.
const STAGE = "#08080a";
const WHITE = "#fafafa";
const RED = "#ff0040";

const WORDMARK = "NORTHWIND";
const HOOK_TEXT = "Which glitch hits harder?";
const VOTE_TEXT = "A, B, or C";

const HOOK = 30;
const OPTION = 84;
const A_AT = HOOK;
const B_AT = A_AT + OPTION;
const C_AT = B_AT + OPTION;
const VOTE_AT = C_AT + OPTION;

const WORDMARK_SIZE = 104;

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// The wordmark, identical in every option: same string, same size, same
// weight, same optical centre. Plain paint only — option B captures this
// subtree through a canvas filter, and a promoted layer (blend mode, CSS
// filter) drops out of that capture.
const Wordmark: React.FC<{ color?: string }> = ({ color = WHITE }) => (
  <AbsoluteFill
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <span
      style={{
        fontFamily: SANS_STACK,
        fontSize: WORDMARK_SIZE,
        fontWeight: 700,
        letterSpacing: "0.02em",
        color,
      }}
    >
      {WORDMARK}
    </span>
  </AbsoluteFill>
);

// The corner label. It appears on the option's first frame and never moves
// again — during the glitch it must be the one thing that is definitely not
// the effect.
const CornerLabel: React.FC<{ letter: string }> = ({ letter }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 4], [0, 1], clampOpts);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        top: 180,
        opacity: p,
      }}
    >
      <span
        style={{
          fontFamily: MONO_STACK,
          fontSize: 64,
          fontWeight: 700,
          color: WHITE,
          letterSpacing: "0.02em",
        }}
      >
        {letter}
      </span>
    </div>
  );
};

// HOOK — the title renders through option A's own treatment, so the question
// demonstrates the first answer before it has been read.
const HookScene: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: STAGE }}>
    <Loop durationInFrames={15}>
      <RGBGlitchText
        text={HOOK_TEXT}
        fontSize={58}
        color={WHITE}
        fontWeight={700}
        glitchAt={0}
        glitchDuration={7}
        intensity={9}
        seed="hook"
      />
    </Loop>
  </AbsoluteFill>
);

// OPTION A — RGB channel separation. The component fires once per mount, so
// Loop restarts its clock and the split lands three times across the beat.
const OptionA: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: STAGE }}>
    <Loop durationInFrames={28}>
      <RGBGlitchText
        text={WORDMARK}
        fontSize={WORDMARK_SIZE}
        color={WHITE}
        fontWeight={700}
        glitchAt={9}
        glitchDuration={9}
        // Intensity is in pixels, so it has to scale with the type: the
        // hook reads at 9 on 58px, this needs ~28 on 104px to land as hard.
        intensity={28}
        seed="option-a"
      />
    </Loop>
    <CornerLabel letter="A" />
  </AbsoluteFill>
);

// OPTION B — continuous corrupted signal over the whole scene. The label
// sits OUTSIDE the filter: it is the control in this experiment, and the
// filter would eat it along with everything else.
const OptionB: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: STAGE }}>
    {/* `frequency` is not a rate of shimmer — it sets a slot of
        30/frequency frames inside which a 2–5 frame burst fires. At the
        default 1 that is one short hit every second, which reads as a
        weaker option A rather than a different flavour. 6 packs the slots
        five frames apart so the corruption never really lets go. */}
    {/* Intensity halved from the first pass: at 0.9 the burst peak threw so
        many blocks that the wordmark was gone, and an option nobody can
        read loses the vote for the wrong reason. 0.5 keeps the signal
        chewed but legible. */}
    <SustainedGlitch intensity={0.5} frequency={5} slices={26}>
      <AbsoluteFill style={{ backgroundColor: STAGE }}>
        <Wordmark />
      </AbsoluteFill>
    </SustainedGlitch>
    <CornerLabel letter="B" />
  </AbsoluteFill>
);

// OPTION C — hard frame-level cuts between two states of the same wordmark.
// The ground never changes, only the mark, so the cut is the whole event.
const C_STATE = 34;
const C_CUT = 8;

const OptionC: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: STAGE }}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={33}>
        <AbsoluteFill style={{ backgroundColor: STAGE }}>
          <Wordmark />
        </AbsoluteFill>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={glitchCut({ intensity: 1, slices: 26, rgbSplit: 1.2 })}
        timing={linearTiming({ durationInFrames: C_CUT })}
      />
      <TransitionSeries.Sequence durationInFrames={C_STATE}>
        <AbsoluteFill style={{ backgroundColor: STAGE }}>
          <Wordmark color={RED} />
        </AbsoluteFill>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={glitchCut({ intensity: 1, slices: 26, rgbSplit: 1.2 })}
        timing={linearTiming({ durationInFrames: C_CUT })}
      />
      <TransitionSeries.Sequence durationInFrames={33}>
        <AbsoluteFill style={{ backgroundColor: STAGE }}>
          <Wordmark />
        </AbsoluteFill>
      </TransitionSeries.Sequence>
    </TransitionSeries>
    <CornerLabel letter="C" />
  </AbsoluteFill>
);

// THE VOTE — the three letters side by side, each carrying a trace of its
// own flavour: A splits its channels, B tears in slices, C blinks whole.
const VoteLetter: React.FC<{ letter: string; index: number }> = ({
  letter,
  index,
}) => {
  const frame = useCurrentFrame();
  const size = 132;
  const base: React.CSSProperties = {
    fontFamily: SANS_STACK,
    fontSize: size,
    fontWeight: 700,
    color: WHITE,
    letterSpacing: "-0.02em",
  };

  if (index === 0) {
    const on = frame % 12 < 4;
    const jitter = (s: string) =>
      on ? (random(`${s}-${frame}`) * 2 - 1) * 10 : 0;
    return (
      <div style={{ position: "relative", display: "inline-block" }}>
        <span style={base}>{letter}</span>
        {on
          ? [
              { c: RED, k: "r" },
              { c: "#00ff80", k: "g" },
              { c: "#0080ff", k: "b" },
            ].map((ch) => (
              <span
                key={ch.k}
                style={{
                  ...base,
                  position: "absolute",
                  left: 0,
                  top: 0,
                  color: ch.c,
                  mixBlendMode: "screen",
                  transform: `translateX(${jitter(ch.k)}px)`,
                }}
              >
                {letter}
              </span>
            ))
          : null}
      </div>
    );
  }

  if (index === 1) {
    // Sliced: the glyph is drawn in bands, each shoved sideways on its own
    // clock, which is what the sustained corruption does to a whole frame.
    //
    // Offsets are in PIXELS, not percentages: a percentage `top` on an
    // absolutely positioned child resolves against its containing block —
    // here the band, not the glyph — so the letter clipped itself away to
    // a stub.
    const bands = 5;
    const boxH = size * 1.15;
    const bandH = boxH / bands;
    return (
      <div
        style={{
          position: "relative",
          display: "inline-block",
          height: boxH,
          width: size * 0.78,
        }}
      >
        {Array.from({ length: bands }, (_, i) => {
          const shove =
            random(`slice-${i}-${Math.floor(frame / 3)}`) > 0.55
              ? (random(`shove-${i}-${Math.floor(frame / 3)}`) * 2 - 1) * 16
              : 0;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: i * bandH,
                height: bandH,
                overflow: "hidden",
              }}
            >
              <span
                style={{
                  ...base,
                  position: "absolute",
                  left: shove,
                  top: -i * bandH,
                  display: "block",
                  lineHeight: `${boxH}px`,
                }}
              >
                {letter}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  const visible = frame % 14 < 10;
  return (
    <div style={{ display: "inline-block", opacity: visible ? 1 : 0.12 }}>
      <span style={base}>{letter}</span>
    </div>
  );
};

const VoteScene: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  // The film signs off inside a flash: full-frame white for two frames, then
  // black on the last frame — the same black the hook opens on, so the cut
  // back is hidden inside the blowout.
  const flash = frame >= total - 8 && frame < total - 5;
  const black = frame >= total - 5;
  return (
    <AbsoluteFill style={{ backgroundColor: STAGE }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 96,
        }}
      >
        {["A", "B", "C"].map((letter, i) => (
          <VoteLetter key={letter} letter={letter} index={i} />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1100,
          display: "flex",
          justifyContent: "center",
          opacity: interpolate(frame, [6, 18], [0, 1], {
            ...clampOpts,
            easing: Easing.bezier(0.22, 1, 0.36, 1),
          }),
        }}
      >
        <span
          style={{
            fontFamily: SANS_STACK,
            fontSize: 52,
            fontWeight: 700,
            color: WHITE,
            letterSpacing: "-0.02em",
          }}
        >
          {VOTE_TEXT}
        </span>
      </div>
      {flash ? (
        <AbsoluteFill style={{ backgroundColor: "#ffffff" }} />
      ) : null}
      {black ? <AbsoluteFill style={{ backgroundColor: STAGE }} /> : null}
    </AbsoluteFill>
  );
};

export const Eng03WhichGlitchDemo: React.FC = () => {
  const voteLength = ENG03_WHICH_GLITCH_DURATION - VOTE_AT;
  return (
    <AbsoluteFill style={{ backgroundColor: STAGE }}>
      <Sequence durationInFrames={HOOK} layout="none">
        <HookScene />
      </Sequence>
      {/* Hard cuts between the options — see the note at the top of the
          file: two canvas captures can never be mounted at once, and an
          identical join is what makes the vote fair. */}
      <Sequence from={A_AT} durationInFrames={OPTION} layout="none">
        <OptionA />
      </Sequence>
      <Sequence from={B_AT} durationInFrames={OPTION} layout="none">
        <OptionB />
      </Sequence>
      <Sequence from={C_AT} durationInFrames={OPTION} layout="none">
        <OptionC />
      </Sequence>
      <Sequence from={VOTE_AT} durationInFrames={voteLength} layout="none">
        <VoteScene total={voteLength} />
      </Sequence>
    </AbsoluteFill>
  );
};
