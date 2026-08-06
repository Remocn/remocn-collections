import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { ShaderWarp } from "@/components/remocn/shader-warp";
import { SoftBlurIn } from "@/components/remocn/soft-blur-in";
import { PerCharacterRise } from "@/components/remocn/per-character-rise";

// TUT-03 — 3 text animations (REM-57). "Micro-tutorials", episode 3.
// One headline — "Ship faster" — in the same weight, size and position for
// the whole film, so the only variable is the motion. f0–48 it sits dead
// still (the baseline the three variants have to beat), then three beats of
// 78 frames each animate it in three grammars: stillness, per-letter, whole
// line. Identical neutral joins, one unchanging ground, a recap card and the
// lockup.
export const TUT03_THREE_TEXT_ANIMATIONS_DURATION = 390;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "600"],
});

const DUR = TUT03_THREE_TEXT_ANIMATIONS_DURATION;
const HEADLINE = "Ship faster";
const HOOK_TEXT = "3 text animations. One rule";
const RULE_TEXT = "Pick the feeling first";
const CTA_TEXT = "Save this for your next launch";

const HOOK_BEAT = 48;
const BEAT = 78;
// The tail of every beat is the same ten-frame neutral fade — the join must
// never colour the comparison, so it cannot be one of the three moves.
const JOIN = 10;
const RULE_AT = HOOK_BEAT + BEAT * 3; // 282
const OUTRO_AT = 348;

// Peak shader time (ms) of the cosine cycle. The ground has to stay under
// the type: at this peak the field's fastest drift is equivalent to speed
// ≈0.29, slow enough that nothing moves frame to frame.
const PEAK_MS = 1800;
const GROUND_COLORS = ["#0c0c14", "#232338", "#0c0c14", "#3b3b5e"];

const HEADLINE_SIZE = 96;
const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const SANS_STACK = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;
const MONO_STACK = "ui-monospace, 'SF Mono', Menlo, monospace";

// One ground for the whole film, on a full cosine cycle: shader time leaves
// 0 and comes home to 0 at the wrap with zero velocity at both ends, so the
// loop is continuous in position AND speed (the RC-02 clock).
const Ground: React.FC = () => {
  const frame = useCurrentFrame();
  const timeMs = (PEAK_MS * (1 - Math.cos((2 * Math.PI * frame) / DUR))) / 2;
  const speed = frame <= 0 ? 0 : (timeMs * 30) / (frame * 1000);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0c0c14" }}>
      <ShaderWarp
        speed={speed}
        colors={GROUND_COLORS}
        proportion={0.5}
        softness={1}
        distortion={0.18}
        swirl={0.32}
      />
    </AbsoluteFill>
  );
};

// Every variant renders into this box. Identical geometry in all four beats
// (baseline included) is the whole experiment — move the type between beats
// and there is nothing left to compare.
const HEADLINE_BOX: React.CSSProperties = {
  position: "absolute",
  left: 60,
  right: 60,
  top: 0,
  height: "82%",
};

// The dead baseline: the same line, no motion at all.
const StaticHeadline: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <div style={{ ...HEADLINE_BOX, opacity }}>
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
          fontSize: HEADLINE_SIZE,
          fontWeight: 600,
          color: "#fafafa",
          letterSpacing: "-0.05em",
          fontFamily: SANS_STACK,
        }}
      >
        {HEADLINE}
      </span>
    </div>
  </div>
);

// The fixed label: same pill, same place, every beat — only the words
// change, and they change on the frame the motion starts so the viewer
// reads the movement before the name.
const LabelPill: React.FC<{ name: string; mood: string; opacity: number }> = ({
  name,
  mood,
  opacity,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 1290,
      display: "flex",
      justifyContent: "center",
      opacity,
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        gap: 22,
        padding: "26px 42px",
        borderRadius: 999,
        backgroundColor: "rgba(9, 9, 14, 0.62)",
        border: "1px solid rgba(255, 255, 255, 0.10)",
      }}
    >
      <span
        style={{
          fontFamily: MONO_STACK,
          fontSize: 34,
          fontWeight: 500,
          color: "#fafafa",
          letterSpacing: "0.01em",
        }}
      >
        {name}
      </span>
      <span
        style={{
          fontFamily: SANS_STACK,
          fontSize: 30,
          fontWeight: 400,
          color: "rgba(255, 255, 255, 0.55)",
        }}
      >
        {mood}
      </span>
    </div>
  </div>
);

const SlideInLine: React.FC = () => {
  const frame = useCurrentFrame();
  const easing = Easing.bezier(0.22, 1, 0.36, 1);
  const p = interpolate(frame, [0, 27], [0, 1], { ...clampOpts, easing });
  return (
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
          fontSize: HEADLINE_SIZE,
          fontWeight: 600,
          color: "#fafafa",
          letterSpacing: "-0.03em",
          fontFamily: SANS_STACK,
          display: "inline-block",
          opacity: p,
          transform: `translateX(${interpolate(p, [0, 1], [-64, 0])}px)`,
        }}
      >
        {HEADLINE}
      </span>
    </div>
  );
};

const VARIANTS = [
  {
    key: "soft-blur-in",
    mood: "calm · premium",
    // Stillness: the line resolves out of blur and barely travels.
    render: () => (
      <SoftBlurIn
        text={HEADLINE}
        blur={16}
        fontSize={HEADLINE_SIZE}
        color="#fafafa"
        fontWeight={600}
        speed={0.85}
      />
    ),
  },
  {
    key: "per-character-rise",
    mood: "energetic · launch",
    // Per letter: the word arrives as eleven small events.
    render: () => (
      <PerCharacterRise
        text={HEADLINE}
        distance={34}
        fontSize={HEADLINE_SIZE}
        color="#fafafa"
        fontWeight={600}
      />
    ),
  },
  {
    key: "line-by-line-slide",
    mood: "confident · editorial",
    // The whole line as one object, travelling on the x-axis.
    //
    // This is line-by-line-slide's entrance reproduced exactly — same
    // 27-frame duration, same bezier(0.22, 1, 0.36, 1), same travel — rather
    // than the component itself, because the component also schedules its
    // OWN exit at `durationInFrames - 18` and that duration is the beat's:
    // it would slide out sideways while the other two just fade, and the
    // join is the one thing in this film that must not vary. What the
    // viewer sees animate IN is what the component does; the film owns the
    // way it leaves.
    render: () => <SlideInLine />,
  },
];

// One variant beat: the move plays, holds long enough for the mood to
// register, then the identical neutral fade clears it.
const VariantBeat: React.FC<{ index: number }> = ({ index }) => {
  const frame = useCurrentFrame();
  const variant = VARIANTS[index];
  const opacity = interpolate(frame, [BEAT - JOIN, BEAT], [1, 0], {
    ...clampOpts,
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  return (
    <>
      <div style={{ ...HEADLINE_BOX, opacity }}>{variant.render()}</div>
      <LabelPill name={variant.key} mood={variant.mood} opacity={opacity} />
    </>
  );
};

// The recap: the three moods as a stack, each tagged with the component you
// would actually install, then the takeaway.
const RuleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const rows = VARIANTS.map((v) => ({
    mood: v.mood.split(" · ")[0],
    name: v.key,
  }));
  const ruleP = interpolate(frame, [34, 50], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  // Same ten-frame neutral fade that ends every other beat.
  const out = interpolate(
    frame,
    [OUTRO_AT - RULE_AT - JOIN, OUTRO_AT - RULE_AT],
    [1, 0],
    { ...clampOpts, easing: Easing.bezier(0.4, 0, 1, 1) },
  );
  // `out` rides the two bounded boxes below, never a full-frame wrapper: an
  // AbsoluteFill with opacity < 1 above the ground shader is a sibling
  // composite and drops the WebGL layer under headless ANGLE.
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 560,
          display: "flex",
          flexDirection: "column",
          gap: 34,
          opacity: out,
        }}
      >
        {rows.map((row, i) => {
          const local = frame - i * 8;
          const p = interpolate(local, [0, 16], [0, 1], {
            ...clampOpts,
            easing: Easing.bezier(0.22, 1, 0.36, 1),
          });
          return (
            <div
              key={row.name}
              style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: 24,
                paddingBottom: 26,
                borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
                opacity: p,
                transform: `translateX(${interpolate(p, [0, 1], [22, 0])}px)`,
              }}
            >
              <span
                style={{
                  fontFamily: SANS_STACK,
                  fontSize: 62,
                  fontWeight: 600,
                  color: "#fafafa",
                  letterSpacing: "-0.03em",
                }}
              >
                {row.mood}
              </span>
              <span
                style={{
                  fontFamily: MONO_STACK,
                  fontSize: 27,
                  color: "rgba(255, 255, 255, 0.5)",
                }}
              >
                {row.name}
              </span>
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 1120,
          opacity: ruleP * out,
          transform: `translateX(${interpolate(ruleP, [0, 1], [22, 0])}px)`,
        }}
      >
        <span
          style={{
            fontFamily: SANS_STACK,
            fontSize: 58,
            fontWeight: 600,
            color: "#fafafa",
            letterSpacing: "-0.03em",
          }}
        >
          {RULE_TEXT}
        </span>
      </div>
    </AbsoluteFill>
  );
};

// The remocn mark — the R letterform inlined from remocn-new-logo so the
// outro lockup needs no asset fetch.
const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

// The series sign-off, with the CTA sitting under it.
const OutroLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const enterEasing = Easing.bezier(0.22, 1, 0.36, 1);
  const p = interpolate(frame, [0, 18], [0, 1], {
    ...clampOpts,
    easing: enterEasing,
  });
  const ctaP = interpolate(frame, [12, 28], [0, 1], {
    ...clampOpts,
    easing: enterEasing,
  });
  const fontSize = 108;
  return (
    <AbsoluteFill>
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
          opacity: p,
          transform: `translateX(${interpolate(p, [0, 1], [28, 0])}px)`,
          filter: `blur(${interpolate(p, [0, 1], [10, 0])}px)`,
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
              <path d={R_PATH} fill="#fafafa" />
            </svg>
          </div>
          <span
            style={{
              lineHeight: 1,
              fontFamily: SANS_STACK,
              fontWeight: 400,
              fontSize,
              letterSpacing: "-0.03em",
              color: "#fafafa",
            }}
          >
            emocn
          </span>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1180,
          display: "flex",
          justifyContent: "center",
          opacity: ctaP,
          transform: `translateX(${interpolate(ctaP, [0, 1], [18, 0])}px)`,
        }}
      >
        <span
          style={{
            fontFamily: SANS_STACK,
            fontSize: 38,
            fontWeight: 400,
            color: "rgba(255, 255, 255, 0.62)",
            letterSpacing: "-0.01em",
          }}
        >
          {CTA_TEXT}
        </span>
      </div>
    </AbsoluteFill>
  );
};

// The hook: the line sits dead still while the promise is made under it.
const HookBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [HOOK_BEAT - JOIN, HOOK_BEAT], [1, 0], {
    ...clampOpts,
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const hookP = interpolate(frame, [4, 20], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  return (
    <>
      <StaticHeadline opacity={out} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1290,
          display: "flex",
          justifyContent: "center",
          opacity: Math.min(hookP, out),
          transform: `translateX(${interpolate(hookP, [0, 1], [20, 0])}px)`,
        }}
      >
        <span
          style={{
            fontFamily: SANS_STACK,
            fontSize: 44,
            fontWeight: 600,
            color: "#fafafa",
            letterSpacing: "-0.02em",
            textShadow: "0 2px 16px rgba(0, 0, 0, 0.5)",
          }}
        >
          {HOOK_TEXT}
        </span>
      </div>
    </>
  );
};

export const Tut03ThreeTextAnimationsDemo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0c0c14" }}>
      <Ground />
      <Sequence durationInFrames={HOOK_BEAT} layout="none">
        <HookBeat />
      </Sequence>
      {VARIANTS.map((variant, i) => (
        <Sequence
          key={variant.key}
          from={HOOK_BEAT + i * BEAT}
          durationInFrames={BEAT}
          layout="none"
        >
          <VariantBeat index={i} />
        </Sequence>
      ))}
      <Sequence
        from={RULE_AT}
        durationInFrames={OUTRO_AT - RULE_AT}
        layout="none"
      >
        <RuleCard />
      </Sequence>
      <Sequence from={OUTRO_AT} layout="none">
        <OutroLockup />
      </Sequence>
    </AbsoluteFill>
  );
};
