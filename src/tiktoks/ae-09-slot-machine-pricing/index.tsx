import React from "react";
import {
  AbsoluteFill,
  Easing,
  Loop,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { GlassCodeBlock } from "@/components/remocn/glass-code-block";
import { MicroScaleFade } from "@/components/remocn/micro-scale-fade";
import { SlotMachineRoll } from "@/components/remocn/slot-machine-roll";
import { Typewriter } from "@/components/remocn/typewriter";

// AE-09 — Slot Machine Pricing (REM-66). "This is not After Effects", ep. 9.
//
// `slot-machine-roll` is not a slot machine. It is ONE staggered flip: two
// strings, a 2-cell strip per column, a spring per column offset by 4 frames.
// There is no spin, no deceleration, and its own overshoot is clamped away.
//
// So the spin is built out of the component instead of around it — a chain of
// real flips whose slots get longer (8f → 24f) while each one's `speed` is set
// to finish exactly inside its slot. Each flip starts from the value the last
// one landed on, so the reel never jumps, and the deceleration everyone reads
// as "the machine slowing down" is just the schedule. That IS the episode: the
// effect is a composition, not a plugin.
//
// f0–112 the reel · f112 lock and mechanical bounce · f120 "free forever" ·
// f145 hard cut to the code · f208 the reel spins back up under the lockup,
// landing the wrap on the exact flip frame 0 opens on.
export const AE09_SLOT_MACHINE_DURATION = 240;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "700"],
});

const SANS_STACK = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;

const STAGE = "#0a0a0c";
const CARD = "#ffffff";
const INK = "#0d0f14";
const MUTED = "#8b909b";

const CARD_X = 130;
const CARD_Y = 600;
const CARD_W = 820;
const CARD_H = 700;
const PRICE_SIZE = 260;

const INSTALL_CMD = "npx shadcn add @remocn/slot-machine-roll";

// The component's own API, and the exact call that lands the price.
const CODE = `export const Price = () => (
  <AbsoluteFill>
    <SlotMachineRoll
      from="$49"
      to="$0"
      speed={1.1}
    />
  </AbsoluteFill>
);`;

// A flip's spring plus its 4-frame per-column stagger is spent by component
// frame ~17, so this speed puts every flip's travel at ~8 real frames.
//
// It is the same for every flip on purpose. The first cut slowed the flips
// themselves down as the reel decelerated, and a slow flip shows you the
// mechanism: the window is exactly one cell tall, so mid-travel is the bottom
// half of one glyph above the top half of the next, and held on screen for
// twenty frames that reads as a broken glyph rather than a spin. Real reels
// decelerate by holding LONGER BETWEEN stops while each stop stays quick —
// so the flips stay fast and the slots get longer around them.
const FLIP_SPEED = 2.1;
const FLIP_TRAVEL = 8;

const START_VALUE = "$49";
const REEL: Array<{ to: string; len: number }> = [
  { to: "$36", len: 8 },
  { to: "$27", len: 8 },
  { to: "$41", len: 9 },
  { to: "$18", len: 10 },
  { to: "$33", len: 12 },
  { to: "$24", len: 14 },
  { to: "$15", len: 17 },
  { to: "$19", len: 20 },
  // The lock. Passing a two-character value makes the component pad it to
  // " $0", so every reel turns on the last flip — the $ steps right a column
  // and the tens digit empties. Slot machines land with all reels moving.
  { to: "$0", len: 47 },
];

const FLIPS = (() => {
  let at = 0;
  return REEL.map((step, i) => {
    const flip = {
      at,
      len: step.len,
      from: i === 0 ? START_VALUE : REEL[i - 1].to,
      to: step.to,
    };
    at += step.len;
    return flip;
  });
})();

const LAST = FLIPS[FLIPS.length - 1];
// When the reels actually stop — the last flip's travel, not the last slot's
// end. The kick has to land on the frame the drum hits its stop.
const LOCK_AT = LAST.at + FLIP_TRAVEL;
const LABEL_AT = LOCK_AT + 10;
const REVEAL_AT = 145;
const TAIL_AT = 208;

// The tail spins on a two-flip cycle — $49 → $36 → $49 — rather than looping
// the first flip alone. A single looped flip ends on $36 while f0 starts on
// $49, and the wrap would swap the value without rolling it; going back and
// forth lands the last frame on the value f0 opens at, so the wrap is just
// another flip boundary, of which the spin has nine.
const TAIL_FLIP = FLIPS[0];
const TAIL_CYCLE = FLIP_TRAVEL * 2;

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);

// One flip. The blur is the only thing here the component does not do itself,
// and it belongs to the flip rather than to the film: it pulses over the eight
// frames of travel and clears while the value holds, which is what a reel
// looks like — smeared while turning, crisp when stopped. That also means the
// long holds late in the spin are sharp and readable for free.
const Reel: React.FC<{
  from: string;
  to: string;
  shift: number;
  bounce: number;
}> = ({ from, to, shift, bounce }) => {
  const local = useCurrentFrame();
  const blur = interpolate(local, [0, 3, FLIP_TRAVEL], [4, 9, 0], clampOpts);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: CARD_W,
        height: CARD_H - 150,
        filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
        transform:
          shift === 0 && bounce === 0
            ? undefined
            : `translate(${shift}px, ${bounce}px)`,
      }}
    >
      <SlotMachineRoll
        from={from}
        to={to}
        speed={FLIP_SPEED}
        fontSize={PRICE_SIZE}
        color={INK}
        fontWeight={700}
      />
    </div>
  );
};

const PriceCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      left: CARD_X,
      top: CARD_Y,
      width: CARD_W,
      height: CARD_H,
      borderRadius: 44,
      background: CARD,
      overflow: "hidden",
      boxShadow: "0 40px 120px rgba(0, 0, 0, 0.55)",
    }}
  >
    {children}
    {/* The reel window: a static shade top and bottom, so the digits look
        like they are turning behind glass. Nothing here moves. */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        background:
          "linear-gradient(to bottom, rgba(13,15,20,0.10) 0%, rgba(13,15,20,0) 16%, rgba(13,15,20,0) 84%, rgba(13,15,20,0.10) 100%)",
      }}
    />
  </div>
);

// f0–112: nine flips, each mounted in its own Sequence so the component's
// clock restarts on it.
const SpinScene: React.FC = () => {
  const frame = useCurrentFrame();

  // " $0" is centred as three columns with the first one empty, so the price
  // sits half a column right of the card's middle. It slides home over the
  // last flip and arrives as the reels stop.
  const shift = interpolate(
    frame,
    [LAST.at, LOCK_AT],
    [0, -PRICE_SIZE * 0.35],
    { ...clampOpts, easing: EASE_OUT },
  );

  // The stop. The component clamps its own spring, so the reel can never
  // overshoot its cell — this is the two-frame kick that says the drum hit
  // something solid.
  const b = frame - LOCK_AT;
  const bounce =
    b < 0 || b > 7 ? 0 : [0, 9, 4, -2, 1, 0, 0, 0][Math.max(0, b)] ?? 0;

  return (
    <>
      {FLIPS.map((f) => (
        <Sequence
          key={f.at}
          from={f.at}
          durationInFrames={f.at === LAST.at ? 9999 : f.len}
          layout="none"
        >
          <Reel
            from={f.from}
            to={f.to}
            shift={shift}
            bounce={bounce}
          />
        </Sequence>
      ))}
    </>
  );
};

const CardScene: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: STAGE }}>
    <PriceCard>
      <SpinScene />
      <Sequence from={LABEL_AT} layout="none">
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: CARD_H - 190,
            height: 110,
          }}
        >
          <MicroScaleFade
            text="free forever"
            fontSize={52}
            fontWeight={500}
            color={MUTED}
            speed={1.2}
          />
        </div>
      </Sequence>
    </PriceCard>
  </AbsoluteFill>
);

// The reveal: the same house shape as the rest of the series.
const RevealScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame,
    fps,
    config: { damping: 30, stiffness: 320 },
  });
  return (
    <AbsoluteFill style={{ backgroundColor: STAGE }}>
      <AbsoluteFill
        style={
          pop < 0.999 ? { transform: `scale(${0.86 + 0.14 * pop})` } : undefined
        }
      >
        <GlassCodeBlock
          code={CODE}
          title="price.tsx"
          width={880}
          height={640}
          fontSize={40}
          aura={false}
          glassColor="rgba(14, 14, 18, 0.6)"
        />
      </AbsoluteFill>
      <Sequence from={22} layout="none">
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
            charsPerSecond={60}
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
};

const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

// The sign-off rides the loop tail: the reel is already spinning again
// underneath it, so the wrap costs the film nothing.
const OutroLockup: React.FC = () => {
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
        top: 1370,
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
  );
};

const TailScene: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: STAGE }}>
    <PriceCard>
      <Loop durationInFrames={TAIL_CYCLE} layout="none">
        <Sequence durationInFrames={FLIP_TRAVEL} layout="none">
          <Reel from={TAIL_FLIP.from} to={TAIL_FLIP.to} shift={0} bounce={0} />
        </Sequence>
        <Sequence from={FLIP_TRAVEL} layout="none">
          <Reel from={TAIL_FLIP.to} to={TAIL_FLIP.from} shift={0} bounce={0} />
        </Sequence>
      </Loop>
    </PriceCard>
    <OutroLockup />
  </AbsoluteFill>
);

export const Ae09SlotMachinePricingDemo: React.FC = () => (
  <AbsoluteFill
    style={
      {
        backgroundColor: STAGE,
        // slot-machine-roll and micro-scale-fade both hardcode
        // `var(--font-geist-sans)` in an inline stack; the custom property
        // inherits, which is the only way to put them on the series face.
        "--font-geist-sans": SANS_FAMILY,
      } as React.CSSProperties
    }
  >
    <Sequence durationInFrames={REVEAL_AT} layout="none">
      <CardScene />
    </Sequence>
    {/* hard cut */}
    <Sequence
      from={REVEAL_AT}
      durationInFrames={TAIL_AT - REVEAL_AT}
      layout="none"
    >
      <RevealScene />
    </Sequence>
    <Sequence
      from={TAIL_AT}
      durationInFrames={AE09_SLOT_MACHINE_DURATION - TAIL_AT}
      layout="none"
    >
      <TailScene />
    </Sequence>
  </AbsoluteFill>
);
