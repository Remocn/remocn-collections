import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { whipPan } from "@/components/remocn/whip-pan";
import { NumberWheel } from "@/components/remocn/number-wheel";
import { Switch } from "@/components/remocn/switch";
import { useSwitchTransition } from "@/components/remocn/use-switch-transition";
import { GlassCodeBlock } from "@/components/remocn/glass-code-block";
import { Typewriter } from "@/components/remocn/typewriter";

// AE-07 — Whip Pan Promo (REM-58). "This is not After Effects", episode 7.
// Three fake product screens on one neutral ground, joined by whip-pans that
// alternate direction, then a hard cut to the reveal and a last whip onto the
// lockup. The film opens MID-WHIP — frame one is already blurred and half
// arrived — so the closing whip and the restart read as one continuous
// circuit rather than a loop point.
export const AE07_WHIP_PAN_PROMO_DURATION = 300;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "600"],
});

const SANS_STACK = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;
const MONO_STACK = "ui-monospace, 'SF Mono', Menlo, monospace";

// One neutral ground under all three screens: the whip's motion blur only
// blends cleanly when the frames it smears together are the same colour.
const STAGE = "#f4f4f5";
const INK = "#18181b";
const MUTED = "#71717a";
const LINE = "rgba(24, 24, 27, 0.10)";
const ACCENT = "#4f46e5";
const DARK = "#08080c";

const WHIP = 15;
const HOOK_TEXT = "looks like a $5k promo. it's a component";
const INSTALL_CMD = "npx shadcn add @remocn/whip-pan";

const CODE = `<TransitionSeries.Transition
  presentation={whipPan({
    direction: "left",
  })}
  timing={linearTiming({
    durationInFrames: 15,
  })}
/>`;

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// The film lands mid-flight. This is whip-pan's own entering branch picked
// up at travel 0.55 — same 110% throw, same sin() velocity curve driving
// blur and the along-axis stretch — so the opening is indistinguishable
// from the three real whips, and the wrap closes the circuit.
const WhipSettle: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const travel = interpolate(frame, [0, 12], [0.72, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const velocity = Math.sin(Math.PI * travel);
  const settled = travel >= 0.999;
  return (
    <AbsoluteFill
      style={
        settled
          ? undefined
          : {
              transform: `translateX(${(1 - travel) * 110}%) scaleX(${
                1 + velocity * 0.12
              })`,
              filter: `blur(${velocity * 24}px)`,
            }
      }
    >
      {children}
    </AbsoluteFill>
  );
};

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: STAGE, fontFamily: SANS_STACK }}>
    {children}
  </AbsoluteFill>
);

// Every screen wears the same chrome so the cuts read as one product.
const AppBar: React.FC<{ title: string }> = ({ title }) => (
  <div
    style={{
      position: "absolute",
      left: 70,
      right: 70,
      top: 150,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
    }}
  >
    <span
      style={{
        fontSize: 40,
        fontWeight: 600,
        color: INK,
        letterSpacing: "-0.03em",
      }}
    >
      {title}
    </span>
    <span
      style={{
        width: 54,
        height: 54,
        borderRadius: "50%",
        backgroundColor: ACCENT,
      }}
    />
  </div>
);

// SCREEN 1 — the dashboard. One event: the stat cards pop in, staggered.
//
// The pop is spring-scale-in's grammar hand-applied to the cards: same
// bezier(0.34, 1.56, 0.64, 1) overshoot, same 0.7 start scale, same 11-frame
// span, same 3-frame stagger. The component itself only animates words of a
// text prop, so it cannot wrap a card.
const STATS = [
  { label: "Revenue", value: "$48,210", delta: "+12.4%" },
  { label: "Active users", value: "1,284", delta: "+3.1%" },
  { label: "Churn", value: "0.8%", delta: "−0.2%" },
];

const StatCard: React.FC<{
  index: number;
  label: string;
  value: string;
  delta: string;
}> = ({ index, label, value, delta }) => {
  const frame = useCurrentFrame();
  // Starts BEFORE frame zero (local 8 at f0, staggered back per card): the
  // film joins a promo already running, so the first frame has to be full of
  // product mid-pop rather than an empty stage waiting for it.
  const local = frame + 8 - index * 3;
  const easing = Easing.bezier(0.34, 1.56, 0.64, 1);
  const opacity = interpolate(local, [0, 11], [0, 1], {
    ...clampOpts,
    easing,
  });
  const scale = interpolate(local, [0, 11], [0.7, 1], {
    ...clampOpts,
    easing,
  });
  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        borderRadius: 32,
        border: `1px solid ${LINE}`,
        padding: "44px 48px",
        boxShadow: "0 12px 40px rgba(24, 24, 27, 0.06)",
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: "50% 50%",
      }}
    >
      <div style={{ fontSize: 30, color: MUTED, marginBottom: 16 }}>
        {label}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 20,
        }}
      >
        <span
          style={{
            fontSize: 76,
            fontWeight: 600,
            color: INK,
            letterSpacing: "-0.04em",
          }}
        >
          {value}
        </span>
        <span style={{ fontSize: 30, fontWeight: 600, color: ACCENT }}>
          {delta}
        </span>
      </div>
    </div>
  );
};

const HookLine: React.FC = () => {
  const frame = useCurrentFrame();
  // Snaps in on the frame the screen stops moving — text and picture settle
  // together or the landing reads as two events.
  const p = interpolate(frame, [12, 22], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 1520,
        display: "flex",
        justifyContent: "center",
        opacity: p,
        transform: `translateX(${interpolate(p, [0, 1], [22, 0])}px)`,
      }}
    >
      <span
        style={{
          padding: "26px 40px",
          borderRadius: 999,
          backgroundColor: DARK,
          color: "#fafafa",
          fontSize: 34,
          fontWeight: 600,
          letterSpacing: "-0.02em",
          textAlign: "center",
        }}
      >
        {HOOK_TEXT}
      </span>
    </div>
  );
};

const ScreenOne: React.FC = () => (
  <WhipSettle>
    <Stage>
      <AppBar title="Northwind" />
      <div
        style={{
          position: "absolute",
          left: 70,
          right: 70,
          top: 320,
          display: "flex",
          flexDirection: "column",
          gap: 34,
        }}
      >
        {STATS.map((stat, i) => (
          <StatCard key={stat.label} index={i} {...stat} />
        ))}
      </div>
      <HookLine />
    </Stage>
  </WhipSettle>
);

// SCREEN 2 — the mobile view. One event: the number counts.
//
// number-wheel reads durationInFrames off its OWN Sequence and spends 80% of
// it counting, so it gets a short bounded Sequence rather than the screen's:
// on the full beat it would still be rolling when the whip takes the frame.
const ScreenTwo: React.FC = () => (
  <Stage>
    <AppBar title="This month" />
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 560,
        backgroundColor: "#ffffff",
        borderRadius: 40,
        border: `1px solid ${LINE}`,
        padding: "70px 48px 78px",
        boxShadow: "0 12px 40px rgba(24, 24, 27, 0.06)",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 32, color: MUTED, marginBottom: 26 }}>
        Downloads
      </div>
      <div style={{ position: "relative", height: 150 }}>
        {/* The Sequence has to span the rest of the beat — end it early and
            the number simply vanishes before the whip takes the frame. So
            it stays mounted for 54 frames and `speed` compresses the count
            (which runs over durationInFrames × 0.8) down to ~27 frames,
            landing the total well before the pan. */}
        <Sequence from={6} durationInFrames={54} layout="none">
          <NumberWheel
            from={0}
            to={12480}
            fontSize={132}
            color={INK}
            speed={1.6}
          />
        </Sequence>
      </div>
      <div style={{ fontSize: 30, color: ACCENT, fontWeight: 600 }}>
        +18% vs last month
      </div>
    </div>
  </Stage>
);

// SCREEN 3 — settings. One event: a single toggle flips on.
const SETTINGS_ROWS = ["Email digest", "Auto-deploy", "Two-factor"];

const ScreenThree: React.FC = () => {
  // mode "light" explicitly: the hook's theme defaults differ from the
  // Switch component's own (which hardcodes light), and a dark-resolved
  // track on a white card reads as a broken control.
  const style = useSwitchTransition([{ at: 18, state: "checked", duration: 10 }], {
    primary: ACCENT,
    mode: "light",
  });
  return (
    <Stage>
      <AppBar title="Settings" />
      <div
        style={{
          position: "absolute",
          left: 70,
          right: 70,
          top: 380,
          backgroundColor: "#ffffff",
          borderRadius: 40,
          border: `1px solid ${LINE}`,
          overflow: "hidden",
          boxShadow: "0 12px 40px rgba(24, 24, 27, 0.06)",
        }}
      >
        {SETTINGS_ROWS.map((row, i) => (
          <div
            key={row}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "52px 48px",
              borderBottom:
                i === SETTINGS_ROWS.length - 1 ? undefined : `1px solid ${LINE}`,
            }}
          >
            <span style={{ fontSize: 38, color: INK, fontWeight: 500 }}>
              {row}
            </span>
            {/* Switch renders into an inset-0 root, so it needs a positioned
                cell of its own to sit inside a row. */}
            <div style={{ position: "relative", width: 140, height: 60 }}>
              {i === 1 ? (
                <Switch style={style} size="lg" primary={ACCENT} />
              ) : (
                <Switch state={i === 0 ? "checked" : "unchecked"} size="lg" primary={ACCENT} />
              )}
            </div>
          </div>
        ))}
      </div>
    </Stage>
  );
};

// The reveal: the whole transition, on black, then the install line.
const RevealScene: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: DARK }}>
    <Sequence from={2} layout="none">
      <AbsoluteFill>
        <GlassCodeBlock
          code={CODE}
          title="scene.tsx"
          width={900}
          height={640}
          fontSize={34}
          aura={false}
          glassColor="rgba(12, 12, 16, 0.6)"
        />
      </AbsoluteFill>
    </Sequence>
    <Sequence from={46} layout="none">
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1330,
          height: 140,
        }}
      >
        <Typewriter
          text={INSTALL_CMD}
          charsPerSecond={44}
          cursor={false}
          fontSize={30}
          color="#d4d4d8"
          fontWeight={500}
          className="font-mono!"
        />
      </div>
    </Sequence>
  </AbsoluteFill>
);

// The remocn mark — the R letterform inlined from remocn-new-logo so the
// outro lockup needs no asset fetch.
const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

// The series sign-off. It arrives on the last whip and the loop carries it
// straight back into screen 1, so the lockup is a station on the circuit
// rather than an ending.
const OutroLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [4, 20], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const fontSize = 108;
  return (
    <AbsoluteFill style={{ backgroundColor: DARK }}>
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
          transform: `translateX(${interpolate(p, [0, 1], [26, 0])}px)`,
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
          opacity: p,
        }}
      >
        <span
          style={{
            fontFamily: MONO_STACK,
            fontSize: 30,
            color: "rgba(255, 255, 255, 0.55)",
          }}
        >
          whip-pan
        </span>
      </div>
    </AbsoluteFill>
  );
};

export const Ae07WhipPanPromoDemo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: STAGE }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={60}>
          <ScreenOne />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={whipPan({ direction: "left" })}
          timing={linearTiming({ durationInFrames: WHIP })}
        />
        <TransitionSeries.Sequence durationInFrames={60}>
          <ScreenTwo />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={whipPan({ direction: "right" })}
          timing={linearTiming({ durationInFrames: WHIP })}
        />
        <TransitionSeries.Sequence durationInFrames={60}>
          <ScreenThree />
        </TransitionSeries.Sequence>
        {/* hard cut — the film's single punch, screen straight to source */}
        <TransitionSeries.Sequence durationInFrames={105}>
          <RevealScene />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={whipPan({ direction: "left" })}
          timing={linearTiming({ durationInFrames: WHIP })}
        />
        <TransitionSeries.Sequence durationInFrames={60}>
          <OutroLockup />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
