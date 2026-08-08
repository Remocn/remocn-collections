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
import { NumberWheel } from "@/components/remocn/number-wheel";
import { RollingNumber } from "@/components/remocn/rolling-number";
import { ShaderDotOrbit } from "@/components/remocn/shader-dot-orbit";
import { SlotMachineRoll } from "@/components/remocn/slot-machine-roll";
import { SoftBlurIn } from "@/components/remocn/soft-blur-in";
import { TrackingIn } from "@/components/remocn/tracking-in";

// TUT-07 — Numbers alive (REM-71). "Micro-tutorials", episode 7.
//
// The same value, 12,480, animated three ways in the same place at the same
// size — only the motion differs, which is the only way a three-way
// comparison means anything.
//
// The brief contradicts itself on which component is for what: its takeaway
// says "metrics roll, money spins" while its component table assigns
// number-wheel to metrics and rolling-number to revenue. Going with what the
// components actually DO settles it, and settles a typographic problem at the
// same time: `number-wheel` is an odometer whose places roll over as they
// cross — a cash register — and it renders a real comma via toLocaleString,
// so it takes the money. `rolling-number` counts with a reveal band, which is
// a metrics counter, and its group separator is an EMPTY 0.34em spacer with
// no glyph, so it renders "12 480". On a metric a thin space reads as a
// styling choice; on "$12 480" it would read as broken. Least-harm placement
// rather than a fix, because rolling-number's separator is shared-component
// typography and several shipped demos pass it values I cannot resolve.
//
// f0 static · three 85-frame beats · f300 the takeaway · f390 the lockup over
// the same dead-static number frame 0 opens on.
export const TUT07_NUMBERS_ALIVE_DURATION = 420;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "700"],
});

const SANS_STACK = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;
const STAGE = "#0a0b0f";
const WHITE = "#fafafa";
const DIM = "rgba(250, 250, 250, 0.5)";
const ACCENT = "#c3e88d";

const VALUE = 12480;
const VALUE_TEXT = VALUE.toLocaleString("en-US"); // "12,480"

const NUM_SIZE = 172;
const NUM_TOP = 700;
const NUM_H = 260;
const NAME_TOP = 1140;
const TAG_TOP = 1218;

const HOOK_TEXT = "Static numbers are wasted numbers";
const TAKEAWAY_TEXT = "Match the motion to the meaning";
const CTA_TEXT = "Save this for your next launch";

const BEAT = 85;
const METRICS_AT = 45;
const MONEY_AT = METRICS_AT + BEAT; // 130
const DRAMA_AT = MONEY_AT + BEAT; // 215
const TAKEAWAY_AT = DRAMA_AT + BEAT; // 300
const CTA_AT = 348;
const LOCKUP_AT = 390;

// Each number settles, holds, and only then is labelled — a caption laid over
// the settle steals the one satisfying moment in the beat.
const LABEL_DELAY = 55;

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);

// Both counting components spend 80% of their Sequence on the count, so at
// beat length the count would crawl; `speed` is the lever that sets its real
// length (BEAT × 0.8 ÷ 40 ≈ 1.7 → a 40-frame count).
const COUNT_SPEED = (BEAT * 0.8) / 40;

// The drama beat is a chain of the component's one-step flips, since
// slot-machine-roll is a single staggered flip and not a spin (AE-09). Six
// columns stagger 4 frames apart, so a flip's spring is spent by component
// frame ~37; at 11 real frames per flip that is speed 3.4.
const FLIP_FRAMES = 11;
const FLIP_SPEED = 37 / FLIP_FRAMES;
const REEL = ["38,921", "70,164", "45,307", "91,258", VALUE_TEXT];

const NumberBox: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: NUM_TOP,
      height: NUM_H,
      // Tabular figures inherit, which is the only way to reach inside these
      // components — a proportional digit set makes the number twitch
      // sideways while it animates, the classic tell in this category.
      fontVariantNumeric: "tabular-nums",
    }}
  >
    {children}
  </div>
);

const Labels: React.FC<{ name: string; tag: string }> = ({ name, tag }) => (
  <Sequence from={LABEL_DELAY} layout="none">
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: NAME_TOP,
        height: 60,
      }}
    >
      <SoftBlurIn
        text={name}
        fontSize={34}
        fontWeight={500}
        color={ACCENT}
        speed={1.4}
        className="font-mono!"
      />
    </div>
    <Sequence from={8} layout="none">
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: TAG_TOP,
          height: 110,
        }}
      >
        <TrackingIn
          text={tag}
          fontSize={64}
          fontWeight={700}
          color={WHITE}
          startTracking={0.28}
          startBlur={8}
        />
      </div>
    </Sequence>
  </Sequence>
);

// The static "before" — the exact thing the film argues against, and the
// frame it loops back to.
const StaticNumber: React.FC = () => (
  <NumberBox>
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
          fontSize: NUM_SIZE,
          fontWeight: 700,
          color: WHITE,
          letterSpacing: "-0.03em",
        }}
      >
        {VALUE_TEXT}
      </span>
    </div>
  </NumberBox>
);

export const Tut07NumbersAliveDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const showStatic = frame < METRICS_AT || frame >= CTA_AT;

  return (
    <AbsoluteFill
      style={
        {
          backgroundColor: STAGE,
          "--font-geist-sans": SANS_FAMILY,
        } as React.CSSProperties
      }
    >
      <ShaderDotOrbit
        speed={0.3}
        colorBack={STAGE}
        colors={["#161b28", "#1c2333", "#121622"]}
        size={0.5}
        spreading={1.7}
      />
      {/* The lattice is a texture, not a subject: a radial wash pulls it down
          where the number sits, which also stops the odd bright dot from
          landing against a digit. Alpha inside rgba() — CSS opacity on a
          layer this size would drop the shader under headless ANGLE. */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(78% 42% at 50% 44%, rgba(10,11,15,0.88) 0%, rgba(10,11,15,0.72) 45%, rgba(10,11,15,0) 100%)",
        }}
      />

      {showStatic ? <StaticNumber /> : null}

      {/* Metrics — counts, with a reveal band as each place comes alive. */}
      <Sequence from={METRICS_AT} durationInFrames={BEAT} layout="none">
        <NumberBox>
          <RollingNumber
            from={0}
            to={VALUE}
            fontSize={NUM_SIZE}
            color={WHITE}
            speed={COUNT_SPEED}
          />
        </NumberBox>
        <Labels name="rolling-number" tag="for metrics" />
      </Sequence>

      {/* Money — an odometer, with the currency mark pinned while the places
          roll under it. */}
      <Sequence from={MONEY_AT} durationInFrames={BEAT} layout="none">
        <NumberBox>
          <NumberWheel
            from={0}
            to={VALUE}
            fontSize={NUM_SIZE}
            color={WHITE}
            speed={COUNT_SPEED}
          />
          <CurrencyMark />
        </NumberBox>
        <Labels name="number-wheel" tag="for revenue" />
      </Sequence>

      {/* Drama — a chain of flips, each starting from the value the last one
          landed on, so the reel never jumps. */}
      <Sequence from={DRAMA_AT} durationInFrames={BEAT} layout="none">
        <NumberBox>
          {REEL.map((to, i) => (
            <Sequence
              key={to}
              from={i * FLIP_FRAMES}
              durationInFrames={
                i === REEL.length - 1 ? BEAT : FLIP_FRAMES
              }
              layout="none"
            >
              <SlotMachineRoll
                from={i === 0 ? "00,000" : REEL[i - 1]}
                to={to}
                speed={FLIP_SPEED}
                fontSize={NUM_SIZE}
                color={WHITE}
                fontWeight={700}
              />
            </Sequence>
          ))}
        </NumberBox>
        <Labels name="slot-machine-roll" tag="for the reveal" />
      </Sequence>

      <Sequence
        from={TAKEAWAY_AT}
        durationInFrames={CTA_AT - TAKEAWAY_AT}
        layout="none"
      >
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 60,
            top: 780,
            height: 120,
          }}
        >
          <MicroScaleFade
            text="Count · Roll · Spin"
            fontSize={78}
            fontWeight={700}
            color={WHITE}
            speed={1.5}
          />
        </div>
        <Sequence from={16} layout="none">
          <div
            style={{
              position: "absolute",
              left: 60,
              right: 60,
              top: 930,
              height: 110,
            }}
          >
            <MicroScaleFade
              text={TAKEAWAY_TEXT}
              fontSize={54}
              fontWeight={500}
              color={DIM}
              speed={1.4}
            />
          </div>
        </Sequence>
      </Sequence>

      <Sequence durationInFrames={METRICS_AT} layout="none">
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 60,
            top: NAME_TOP,
            height: 120,
          }}
        >
          <SoftBlurIn
            text={HOOK_TEXT}
            fontSize={56}
            fontWeight={700}
            color={WHITE}
            speed={1.7}
          />
        </div>
      </Sequence>

      <Sequence
        from={CTA_AT}
        durationInFrames={LOCKUP_AT - CTA_AT}
        layout="none"
      >
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 60,
            top: NAME_TOP,
            height: 120,
          }}
        >
          <MicroScaleFade
            text={CTA_TEXT}
            fontSize={52}
            fontWeight={500}
            color={DIM}
            speed={1.5}
          />
        </div>
      </Sequence>

      <Sequence from={LOCKUP_AT} layout="none">
        <OutroLockup />
      </Sequence>
    </AbsoluteFill>
  );
};

// The "$" is laid out from the same expressions the number uses, so it sits
// against the digits instead of near them: six cells at 0.62em plus one
// 0.34em separator, centred, and the mark parked half a cell to the left.
const CurrencyMark: React.FC = () => {
  const digitsEm = 5 * 0.62 + 0.34;
  const halfWidth = (digitsEm * NUM_SIZE) / 2;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <span
        style={{
          transform: `translateX(${-halfWidth - NUM_SIZE * 0.34}px)`,
          fontFamily: SANS_STACK,
          fontSize: NUM_SIZE,
          fontWeight: 700,
          color: WHITE,
          letterSpacing: "-0.03em",
        }}
      >
        $
      </span>
    </div>
  );
};

const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

function OutroLockup() {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 18], [0, 1], {
    ...clampOpts,
    easing: EASE_OUT,
  });
  const x = interpolate(p, [0, 1], [28, 0]);
  const blur = interpolate(p, [0, 1], [10, 0]);
  const fontSize = 92;
  return (
    <div
      style={{
        position: "absolute",
        left: 190,
        right: 190,
        top: NAME_TOP,
        height: 180,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: p,
        transform: `translateX(${x}px)`,
        filter: `blur(${blur}px)`,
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
}
