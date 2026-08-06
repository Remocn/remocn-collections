import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  random,
  useCurrentFrame,
} from "remotion";
import { TransitionSeries } from "@remotion/transitions";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { VhsFilter } from "@/components/remocn/vhs-filter";
import { CrtScreen } from "@/components/remocn/crt-screen";

// RC-05 — 1994 VHS (REM-56). "Recreations", episode 5.
// f0–44 a genuinely modern gradient hero, crisp — then the tape slams on at
// f45 (chroma bleed, tracking wobble, scan lines, torn head-switch band) and
// holds with a blinking REC and camcorder timestamp; at f165 the picture is
// put on a tube — crt-screen takes over with curvature, phosphor mask and
// vignette under the second line; the signal then comes apart and the film
// hard-cuts to the lockup inside its own tear, still on tape, and the noise
// crescendos to its peak on the last frame, so the cut to the clean f0
// reads as the tape rewinding to before the effect existed.
//
// Three hard constraints on what may live inside these html-in-canvas
// filters, all three learned the expensive way here:
//   1. no WebGL — a shader canvas in the capture subtree lands black on
//      roughly every other frame;
//   2. no nesting — an outer filter waiting on an inner filter's paint
//      deadlocks the render outright;
//   3. no promoted layers — anything that gets its own compositing layer
//      (a `filter`, a `mixBlendMode`, `will-change: transform`) is dropped
//      from the capture non-deterministically: the gradient rendered
//      without the headline on one frame and the headline over a black
//      plate on the next. Everything below is paint-only DOM: flat
//      radial-gradient stacks, opacity, translate, text-shadow.
export const RC05_1994_VHS_DURATION = 360;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400"],
});

const HOOK_TEXT = "Make anything look like a 90s tape";
const CRT_TEXT = "two components. any scene";
const TIMESTAMP = "JAN 14 1994  9:41PM";

// Beat markers (frames inside MainScene).
const SLAM_AT = 45;
const OSD_AT = 60;
const CRT_AT = 165;
const MAIN_SCENE = 280;
const REVEAL_SCENE = 80;
// The tear straddles the hard cut at f280: it builds over the tube's last
// seven frames and dies over the tape's first eight.
const TEAR_OUT = 7;
const TEAR_IN = 8;

// The clean scene sells the joke: it must look genuinely current before the
// degradation. Style-of palette verified in RC-02 — indigo, violet, cyan,
// warm coral (the coral is what the chroma bleed smears hardest).
//
// Hand-rolled rather than shader-mesh-gradient or mesh-gradient-bg: both
// break constraint 1 or 3 above (WebGL / blurred blend-mode blobs). Four
// stacked radial-gradients on ONE div are pure paint — no layer, no
// capture race — and the soft stops read as the same modern mesh field.
const MESH: { color: string; rgba: string; w: number; h: number }[] = [
  { color: "#635bff", rgba: "99, 91, 255", w: 74, h: 52 },
  { color: "#a78bfa", rgba: "167, 139, 250", w: 66, h: 46 },
  { color: "#38d9f5", rgba: "56, 217, 245", w: 70, h: 48 },
  { color: "#ff8f70", rgba: "255, 143, 112", w: 62, h: 44 },
];

// `boost` lifts the field for the tube beat: a CRT's phosphor mask throws
// away better than half the incoming luminance (two of every three
// subpixels sit at 0.34), so the picture fed to it has to be hotter than
// the one that looked right on tape.
const ModernGradient: React.FC<{ speed?: number; boost?: number }> = ({
  speed = 0.32,
  boost = 0,
}) => {
  const frame = useCurrentFrame();
  const t = (frame / 30) * speed;
  const mid = 0.55 + boost * 0.35;
  const layers = MESH.map((blob, i) => {
    const phase = i * 1.7;
    const x = 50 + Math.sin(t * Math.PI + phase) * 26;
    const y = 50 + Math.cos(t * Math.PI * 1.3 + phase) * 27;
    return `radial-gradient(${blob.w}% ${blob.h}% at ${x.toFixed(2)}% ${y.toFixed(
      2,
    )}%, ${blob.color} 0%, rgba(${blob.rgba}, ${mid.toFixed(2)}) 38%, rgba(${blob.rgba}, 0) ${(68 + boost * 8).toFixed(0)}%)`;
  });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `${layers.join(", ")}, ${boost > 0 ? "#2b2b6b" : "#171734"}`,
      }}
    />
  );
};

// The glitch cut — the tape tears itself apart instead of dissolving.
//
// It is NOT a TransitionPresentation, and it cannot be one. Constraint 2
// turned out to be broader than nesting: only ONE canvas filter may be
// mounted at a time, and a TransitionSeries transition mounts both scenes
// for the length of its overlap — the outgoing tube rendered pure black
// under every presentation tried here (wave-wipe included). So the two
// scenes hard-cut with no overlap, and the tear is painted INSIDE each of
// them, straddling the join: seven torn frames at the end of the tube,
// eight at the head of the tape. It reads better this way too — the strips
// are part of the signal, so they get the tube's curvature on one side of
// the cut and the tape's chroma bleed on the other.
const TearStrips: React.FC<{ intensity: number; bands?: number }> = ({
  intensity,
  bands = 9,
}) => {
  const frame = useCurrentFrame();
  const shake = Math.min(Math.max(intensity, 0), 1);
  if (shake <= 0.001) {
    return null;
  }
  const wash = shake * shake;
  const drift = (random(`tear-drift-${frame}`) - 0.5) * 90 * shake;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: drift,
          right: -drift,
          top: 0,
          bottom: 0,
          backgroundColor: `rgba(255, 40, 60, ${wash * 0.22})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -drift * 1.7,
          right: drift * 1.7,
          top: 0,
          bottom: 0,
          backgroundColor: `rgba(40, 220, 255, ${wash * 0.18})`,
        }}
      />
      {Array.from({ length: bands }, (_, i) => {
        const seed = `tear-${frame}-${i}`;
        if (random(`${seed}-on`) > 0.22 + shake * 0.66) {
          return null;
        }
        const top = random(`${seed}-y`) * 94;
        const height = 8 + random(`${seed}-h`) * 78;
        const slide = (random(`${seed}-x`) - 0.5) * 210 * shake;
        const bright = random(`${seed}-b`);
        return (
          <div
            key={seed}
            style={{
              position: "absolute",
              left: slide,
              right: -slide,
              top: `${top}%`,
              height,
              backgroundColor:
                bright > 0.56
                  ? `rgba(236, 236, 246, ${0.28 + bright * 0.56})`
                  : `rgba(8, 8, 14, ${0.58 + bright * 0.4})`,
            }}
          />
        );
      })}
    </>
  );
};

// Camcorder OSD type: chunky mono, off-white, hard shadow so it survives
// every filter pass. The OSD lives INSIDE the filtered world — the overlay
// was on the tape, not on the TV.
const OSD_STYLE: React.CSSProperties = {
  fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace",
  fontWeight: 700,
  fontSize: 34,
  letterSpacing: "0.06em",
  color: "#f2f2e9",
  textShadow: "0 0 8px rgba(0, 0, 0, 0.9), 2px 2px 0 rgba(0, 0, 0, 0.55)",
};

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// Headlines inside the tape. Word-staggered opacity with one translateX on
// the run (house rule: text travels on X) and a text-shadow for contrast —
// no blur filter anywhere, because a filtered box is a promoted layer and
// promoted layers fall out of the capture.
const TapeHeadline: React.FC<{ text: string; exitAt?: number }> = ({
  text,
  exitAt,
}) => {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  const enterEasing = Easing.bezier(0.2, 0.8, 0.2, 1);
  const x = interpolate(frame, [0, 18], [22, 0], {
    ...clampOpts,
    easing: enterEasing,
  });
  const exitOpacity =
    exitAt === undefined
      ? 1
      : interpolate(frame, [exitAt, exitAt + 10], [1, 0], {
          ...clampOpts,
          easing: Easing.in(Easing.quad),
        });
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 0,
        height: "84%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: exitOpacity,
      }}
    >
      <span
        style={{
          fontSize: 58,
          fontWeight: 600,
          color: "#ffffff",
          letterSpacing: "-0.02em",
          textAlign: "center",
          lineHeight: 1.15,
          textShadow: "0 2px 18px rgba(0, 0, 0, 0.6)",
          fontFamily: `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`,
          transform: `translateX(${x}px)`,
        }}
      >
        {words.map((word, i) => (
          <span
            key={`${word}-${i}`}
            style={{
              display: "inline-block",
              marginRight: "0.26em",
              opacity: interpolate(frame - i * 2, [0, 8], [0, 1], clampOpts),
            }}
          >
            {word}
          </span>
        ))}
      </span>
    </div>
  );
};

// The camcorder OSD: REC with an off-beat blinking dot, timestamp
// bottom-right with a rare one-frame flicker. Irregularity is the point —
// a metronome blink reads as CSS, not tape.
const CamcorderOsd: React.FC = () => {
  const frame = useCurrentFrame();
  const dotOn = random(`rec-${Math.floor(frame / 11)}`) > 0.3;
  const tsFlicker = random(`ts-${frame}`) > 0.97;
  return (
    <>
      <div
        style={{
          ...OSD_STYLE,
          position: "absolute",
          left: 70,
          top: 96,
          display: "flex",
          alignItems: "center",
          gap: 18,
        }}
      >
        <span>REC</span>
        <span
          style={{
            width: 26,
            height: 26,
            borderRadius: "50%",
            backgroundColor: "#ff3b30",
            boxShadow: "0 0 12px rgba(255, 59, 48, 0.8)",
            opacity: dotOn ? 1 : 0.08,
          }}
        />
      </div>
      <div
        style={{
          ...OSD_STYLE,
          position: "absolute",
          right: 70,
          bottom: 110,
          opacity: tsFlicker ? 0.45 : 1,
        }}
      >
        {TIMESTAMP}
      </div>
    </>
  );
};

// The tube beat can't nest vhs-filter inside crt-screen (the outer filter
// would wait forever on the inner one's paint), so the single most iconic
// tape artifact is hand-rolled as plain DOM instead: a bright tracking band
// crawling up the frame at an uneven pace, plus the ghost that trails it.
const TrackingBand: React.FC = () => {
  const frame = useCurrentFrame();
  const cycle = 96;
  const t = (frame % cycle) / cycle;
  // Uneven crawl: a linear rise with a slow wobble on top, so it never
  // repeats on the beat.
  const y = 108 - t * 128 + Math.sin(frame * 0.19) * 3;
  const bright = 0.14 + random(`band-${Math.floor(frame / 3)}`) * 0.16;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: `${y}%`,
          height: 46,
          background: `linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(236,236,246,${bright}) 45%, rgba(255,255,255,0) 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: `${y + 3.2}%`,
          height: 12,
          background: "rgba(10, 10, 16, 0.35)",
        }}
      />
    </>
  );
};

// Everything that lives on the tape. Paint-only DOM — see the three
// constraints at the top of the file.
const TapedWorld: React.FC<{ band?: boolean; tear?: number }> = ({
  band = false,
  tear,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0f" }}>
      <ModernGradient speed={0.32} boost={band ? 1 : 0} />
      <Sequence from={4} durationInFrames={162}>
        <TapeHeadline text={HOOK_TEXT} exitAt={148} />
      </Sequence>
      <Sequence from={CRT_AT + 8}>
        <TapeHeadline text={CRT_TEXT} />
      </Sequence>
      <Sequence from={OSD_AT}>
        <CamcorderOsd />
      </Sequence>
      {band ? <TrackingBand /> : null}
      {tear === undefined ? null : <TearStrips intensity={tear} />}
    </AbsoluteFill>
  );
};

// f0–285: clean open → tape slam → sustained camcorder → the picture goes
// on a tube. Exactly one canvas filter is mounted at any time: vhs-filter
// owns the first two thirds, crt-screen takes over at f165 and the handover
// IS the beat — the second component announcing itself as the line names it.
const MainScene: React.FC = () => {
  const frame = useCurrentFrame();
  const tapeIn =
    frame < SLAM_AT
      ? 0
      : interpolate(frame, [SLAM_AT, SLAM_AT + 3, SLAM_AT + 15], [1.5, 1.5, 1], {
          ...clampOpts,
          easing: Easing.out(Easing.quad),
        });
  const crtIn = interpolate(frame, [CRT_AT, CRT_AT + 18], [0.25, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  // The signal starts coming apart seven frames before the cut.
  const tear = interpolate(
    frame,
    [MAIN_SCENE - TEAR_OUT, MAIN_SCENE - 1],
    [0, 1],
    clampOpts,
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      {frame < CRT_AT ? (
        <VhsFilter intensity={tapeIn} bleed={1.2} wobble={1} noise={1}>
          <TapedWorld />
        </VhsFilter>
      ) : (
        <CrtScreen
          curvature={crtIn}
          scanlines={crtIn * 0.62}
          vignette={crtIn * 0.85}
          maskScale={3}
        >
          <TapedWorld band tear={tear} />
        </CrtScreen>
      )}
    </AbsoluteFill>
  );
};

// The remocn mark — the R letterform inlined from remocn-new-logo so the
// outro lockup needs no asset fetch.
const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

// The series sign-off, entering on the x-axis inside its own bounded box.
// No blur/drop-shadow filter here either — this lockup is captured through
// the tape pass, and a filtered box is a promoted layer (constraint 3).
const OutroLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const enterEasing = Easing.bezier(0.22, 1, 0.36, 1);
  const p = interpolate(frame, [0, 18], [0, 1], {
    ...clampOpts,
    easing: enterEasing,
  });
  const x = interpolate(p, [0, 1], [28, 0]);
  const fontSize = 108;
  const markH = fontSize;
  return (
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
        transform: `translateX(${x}px)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-end" }}>
        <div style={{ marginBottom: Math.round(fontSize * 0.115) }}>
          <svg
            viewBox={R_VIEWBOX}
            width={markH * R_RATIO}
            height={markH}
            style={{ display: "block" }}
          >
            <path d={R_PATH} fill="#fafafa" />
          </svg>
        </div>
        <span
          style={{
            lineHeight: 1,
            fontFamily: `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`,
            fontWeight: 400,
            fontSize,
            letterSpacing: "-0.03em",
            color: "#fafafa",
            textShadow: "0 2px 18px rgba(0, 0, 0, 0.55)",
          }}
        >
          emocn
        </span>
      </div>
    </div>
  );
};

// f255–360: the lockup on a dark ground, still on tape. The noise holds
// readable through the lockup's entrance, then crescendos — the LAST frame
// is peak tracking noise, so the wrap to the clean f0 reads as the tape
// rewinding to before the effect existed.
const RevealScene: React.FC = () => {
  const frame = useCurrentFrame();
  // The tape lands mid-tear (the cut happened inside the glitch), settles,
  // then the noise crescendos into the wrap.
  const intensity = interpolate(
    frame,
    [0, 8, 42, REVEAL_SCENE - 1],
    [1.7, 0.85, 0.85, 1.8],
    {
      ...clampOpts,
      easing: Easing.in(Easing.quad),
    },
  );
  const noise = interpolate(frame, [42, REVEAL_SCENE - 1], [1, 2], clampOpts);
  const tear = interpolate(frame, [0, TEAR_IN], [1, 0], clampOpts);
  return (
    <VhsFilter intensity={intensity} bleed={1.1} wobble={1.15} noise={noise}>
      <AbsoluteFill style={{ backgroundColor: "#0a0a0f" }}>
        <Sequence from={TEAR_IN + 4}>
          <OutroLockup />
        </Sequence>
        <TearStrips intensity={tear} />
      </AbsoluteFill>
    </VhsFilter>
  );
};

export const Rc05Vhs1994Demo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={MAIN_SCENE}>
          <MainScene />
        </TransitionSeries.Sequence>
        {/* hard cut, no overlap — two canvas filters can never be mounted
            at once; the tear painted inside both scenes carries the join */}
        <TransitionSeries.Sequence durationInFrames={REVEAL_SCENE}>
          <RevealScene />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
