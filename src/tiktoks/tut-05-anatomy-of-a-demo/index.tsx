import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { Button } from "@/components/remocn/button";
import { Confetti } from "@/components/remocn/confetti";
import { Cursor } from "@/components/remocn/cursor";
import { MicroScaleFade } from "@/components/remocn/micro-scale-fade";
import { PerCharacterRise } from "@/components/remocn/per-character-rise";
import { pushThrough } from "@/components/remocn/push-through";
import { SpringScaleIn } from "@/components/remocn/spring-scale-in";
import { StrikethroughReplace } from "@/components/remocn/strikethrough-replace";
import { Toast } from "@/components/remocn/toast";
import { TrackingIn } from "@/components/remocn/tracking-in";
import { useButtonTransition } from "@/components/remocn/use-button-transition";
import { useCursorPath } from "@/components/remocn/use-cursor-path";
import { useToastTransition } from "@/components/remocn/use-toast-transition";

// TUT-05 — Anatomy of a 15s demo (REM-65). "Micro-tutorials", episode 5.
//
// The takeaway is "the timing is not negotiable", so the film refuses to fake
// the timing: the demo it dissects runs in REAL TIME. 450 frames, split
// 60 / 90 / 210 / 90 — exactly 2s, 3s, 7s, 3s — and the timeline's four
// segments are drawn at those same proportions, which is the whole argument
// in one object: DEMO is half the bar. A viewer can count along.
//
// Two layers, and they never mix. The footage (a fake product demo for
// "Shipnote") lives in a TransitionSeries; the analysis chrome — beat markers
// on top, timeline panel at the bottom — is a sibling ABOVE it, so the
// push-through that opens the demo scales and blurs the footage while the bar
// stays nailed to the frame. The brief's "the bar must never be covered" is
// then structural rather than a thing to remember.
//
// f0–30 hook on the empty timeline · f30–480 the 15-second demo · f480–540
// the sign-off, where the playhead snaps home and the bar empties into the
// exact composition frame 0 opens on.
export const TUT05_ANATOMY_DURATION = 552;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "600", "700"],
});

const SANS_STACK = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;
const MONO_STACK = "ui-monospace, 'SF Mono', Menlo, monospace";

// The film's own ground: the edit suite the demo is being watched in.
const GROUND = "#0a0a0c";
const PANEL_BG = "rgba(13, 13, 16, 0.93)";
const PANEL_LINE = "rgba(255, 255, 255, 0.10)";
const LIME = "#c3e88d";
const WHITE = "#fafafa";

// The footage: a light product, so the chrome stays legible by contrast and
// `strikethrough-replace` (which pins a white background it does not expose)
// lands on a screen that is already white.
const PAPER = "#ffffff";
const APP_BG = "#f5f6f8";
const INK = "#0e1015";
const MUTED = "#6b7280";
const HAIRLINE = "#e6e8ec";
const PRIMARY = "#111827";

const DEMO_AT = 30;
const DEMO_LEN = 450;
const TAIL_AT = 480;
const TAIL_LINE_AT = 10; // tail-local; the ten frames before it belong to the
// fade off the CTA — a line that enters during the crossfade is a second
// headline printed over the product's name.
const LOCKUP_AT = 522;

// The demo's four beats, in demo-local frames at 30fps. These numbers are the
// content of the video: 2s, 3s, 7s, 3s.
const BEATS = [
  { at: 0, len: 60, name: "HOOK", label: "0–2s · HOOK", rule: "one claim, big type" },
  { at: 60, len: 90, name: "PROBLEM", label: "2–5s · PROBLEM", rule: "show the pain fast" },
  { at: 150, len: 210, name: "DEMO", label: "5–12s · DEMO", rule: "one action, start to finish" },
  { at: 360, len: 90, name: "CTA", label: "12–15s · CTA", rule: "name it, ask for it" },
];

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);

// ─────────────────────────────────────────────────────────────────────────
// The timeline panel — the spine. Present in every frame of the film.
//
// `progress-steps` was the brief's pick for this and cannot do it: it is a
// stepper, not a timeline. Four steps give it three connecting lines, every
// step lasts the same `stepDuration`, and it has no playhead — so the one
// thing this film has to show, that the four beats are different lengths,
// is the one thing that component flattens.
// ─────────────────────────────────────────────────────────────────────────

const PANEL_X = 40;
const PANEL_W = 1000;
const PANEL_Y = 1360;
const PANEL_H = 212;
const TRACK_X = PANEL_X + 36;
const TRACK_W = PANEL_W - 72;
const GAP = 10;
const BAR_Y = 1444;
const BAR_H = 30;

// Segment rects, laid out from the beats' real durations.
const SEGMENTS = (() => {
  const usable = TRACK_W - GAP * (BEATS.length - 1);
  let x = TRACK_X;
  return BEATS.map((b) => {
    const w = (usable * b.len) / DEMO_LEN;
    const rect = { x, w, from: b.at / DEMO_LEN, to: (b.at + b.len) / DEMO_LEN };
    x += w + GAP;
    return rect;
  });
})();

// The playhead is mapped through the segment layout rather than across the
// raw track, so it crosses a segment's right edge on the exact frame that
// beat ends — gaps included.
const playheadX = (p: number) => {
  for (const s of SEGMENTS) {
    if (p <= s.to) {
      const local = (p - s.from) / (s.to - s.from);
      return s.x + Math.max(0, local) * s.w;
    }
  }
  const last = SEGMENTS[SEGMENTS.length - 1];
  return last.x + last.w;
};

const TimelinePanel: React.FC = () => {
  const frame = useCurrentFrame();
  // Parked at zero before the demo starts, held at the end, and snapped home
  // on the lockup frame — the loop is literally the timeline restarting.
  const p =
    frame < DEMO_AT || frame >= LOCKUP_AT
      ? 0
      : Math.min(1, (frame - DEMO_AT) / DEMO_LEN);

  const seconds = Math.min(15, Math.floor(p * 15));
  const x = playheadX(p);

  return (
    <div
      style={{
        position: "absolute",
        left: PANEL_X,
        top: PANEL_Y,
        width: PANEL_W,
        height: PANEL_H,
        borderRadius: 28,
        background: PANEL_BG,
        border: `1px solid ${PANEL_LINE}`,
        boxShadow: "0 24px 60px rgba(0, 0, 0, 0.45)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 36,
          top: 30,
          fontFamily: MONO_STACK,
          fontSize: 22,
          letterSpacing: "0.16em",
          color: "rgba(255, 255, 255, 0.42)",
        }}
      >
        TIMELINE
      </div>
      <div
        style={{
          position: "absolute",
          right: 36,
          top: 30,
          fontFamily: MONO_STACK,
          fontSize: 22,
          letterSpacing: "0.02em",
          color: WHITE,
        }}
      >
        {`0:${String(seconds).padStart(2, "0")} / 0:15`}
      </div>

      {SEGMENTS.map((s, i) => {
        const fill = interpolate(p, [s.from, s.to], [0, 1], clampOpts);
        const active = p >= s.from && p < s.to;
        const done = p >= s.to;
        return (
          <React.Fragment key={BEATS[i].name}>
            <div
              style={{
                position: "absolute",
                left: s.x - PANEL_X,
                top: BAR_Y - PANEL_Y,
                width: s.w,
                height: BAR_H,
                borderRadius: 8,
                background: "rgba(255, 255, 255, 0.11)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${fill * 100}%`,
                  background: LIME,
                }}
              />
            </div>
            <div
              style={{
                position: "absolute",
                left: s.x - PANEL_X,
                top: BAR_Y - PANEL_Y + BAR_H + 16,
                width: s.w,
                textAlign: "center",
                fontFamily: SANS_STACK,
                fontSize: 21,
                fontWeight: 700,
                letterSpacing: "0.1em",
                color:
                  active || done ? WHITE : "rgba(255, 255, 255, 0.38)",
              }}
            >
              {BEATS[i].name}
            </div>
          </React.Fragment>
        );
      })}

      {/* Playhead */}
      <div
        style={{
          position: "absolute",
          left: x - PANEL_X - 1.5,
          top: BAR_Y - PANEL_Y - 14,
          width: 3,
          height: BAR_H + 28,
          background: WHITE,
          borderRadius: 2,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x - PANEL_X - 7,
          top: BAR_Y - PANEL_Y - 22,
          width: 14,
          height: 14,
          borderRadius: 999,
          background: WHITE,
        }}
      />
    </div>
  );
};

// The beat marker — ink on the footage, because every one of the four beats
// is a light screen. It arrives on the downbeat of its own segment.
const BeatMarker: React.FC<{ label: string; rule: string }> = ({
  label,
  rule,
}) => {
  const frame = useCurrentFrame();
  const ruleIn = interpolate(frame, [10, 24], [0, 1], {
    ...clampOpts,
    easing: EASE_OUT,
  });
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 206,
          height: 86,
          filter: "drop-shadow(0 0 20px rgba(255, 255, 255, 0.9))",
        }}
      >
        <PerCharacterRise
          text={label}
          fontSize={46}
          fontWeight={700}
          color={INK}
          distance={18}
          speed={1.25}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 292,
          height: 56,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: ruleIn,
          filter: "drop-shadow(0 0 16px rgba(255, 255, 255, 0.9))",
        }}
      >
        <span
          style={{
            fontFamily: SANS_STACK,
            fontSize: 34,
            fontWeight: 500,
            color: MUTED,
            letterSpacing: "-0.01em",
          }}
        >
          {rule}
        </span>
      </div>
    </>
  );
};

// ─────────────────────────────────────────────────────────────────────────
// The film's hook: the structure itself, on an empty timeline.
// ─────────────────────────────────────────────────────────────────────────

const HookCard: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: GROUND }}>
    <div style={{ position: "absolute", left: 60, right: 60, top: 720, height: 130 }}>
      <MicroScaleFade
        text="15 seconds"
        fontSize={116}
        fontWeight={700}
        color={WHITE}
        speed={1.6}
      />
    </div>
    <Sequence from={5} layout="none">
      <div
        style={{ position: "absolute", left: 60, right: 60, top: 856, height: 130 }}
      >
        <MicroScaleFade
          text="Four beats"
          fontSize={116}
          fontWeight={700}
          color={LIME}
          speed={1.6}
        />
      </div>
    </Sequence>
  </AbsoluteFill>
);

// ─────────────────────────────────────────────────────────────────────────
// BEAT 1 — the demo's own hook. One claim, big type, readable almost
// immediately: a hook that needs an entrance has already spent its two
// seconds. `spring-scale-in` is a text component (not the UI-entrance
// wrapper the brief assumed), and this is the line it was built for.
// ─────────────────────────────────────────────────────────────────────────

// spring-scale-in lays its words out with a trailing `0.25em` margin on the
// last one too, so a centred line sits half a margin left of the frame's
// centre — at 124px that is a visible 16px against the marker above it.
const WORD_MARGIN_FIX = "translateX(16px)";

const BeatHook: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: PAPER }}>
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 690,
        height: 150,
        transform: WORD_MARGIN_FIX,
      }}
    >
      <SpringScaleIn
        text="Changelogs"
        fontSize={124}
        fontWeight={700}
        color={INK}
        staggerDelay={3}
        speed={1.2}
      />
    </div>
    <Sequence from={4} layout="none">
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 842,
          height: 150,
          transform: WORD_MARGIN_FIX,
        }}
      >
        <SpringScaleIn
          text="in one click"
          fontSize={124}
          fontWeight={700}
          color={INK}
          staggerDelay={3}
          speed={1.2}
        />
      </div>
    </Sequence>
  </AbsoluteFill>
);

// ─────────────────────────────────────────────────────────────────────────
// BEAT 2 — the problem. A document that is obviously the old way, and one
// struck line through the middle of it.
// ─────────────────────────────────────────────────────────────────────────

const PlaceholderRows: React.FC<{
  top: number;
  rows: number[];
  left: number;
}> = ({ top, rows, left }) => (
  <>
    {rows.map((w, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left,
          top: top + i * 34,
          width: w,
          height: 14,
          borderRadius: 4,
          background: i % 4 === 3 ? "#e9ebef" : "#dfe2e7",
        }}
      />
    ))}
  </>
);

const BeatProblem: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: PAPER }}>
    {/* window chrome — the filename does most of the work */}
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 388,
        height: 64,
        borderBottom: `1px solid ${HAIRLINE}`,
        display: "flex",
        alignItems: "center",
        paddingLeft: 60,
        gap: 12,
      }}
    >
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
        <div
          key={c}
          style={{ width: 14, height: 14, borderRadius: 999, background: c }}
        />
      ))}
      <span
        style={{
          marginLeft: 22,
          fontFamily: SANS_STACK,
          fontSize: 26,
          fontWeight: 500,
          color: MUTED,
        }}
      >
        release-notes-FINAL-v3.docx
      </span>
    </div>

    {/* a toolbar with far too much in it */}
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 476,
        display: "flex",
        gap: 10,
      }}
    >
      {Array.from({ length: 11 }, (_, i) => (
        <div
          key={i}
          style={{
            width: 44,
            height: 36,
            borderRadius: 8,
            background: "#eef0f3",
            border: `1px solid ${HAIRLINE}`,
          }}
        />
      ))}
    </div>

    <PlaceholderRows
      left={60}
      top={568}
      rows={[520, 610, 480, 560, 300, 590, 520]}
    />
    <PlaceholderRows
      left={640}
      top={568}
      rows={[340, 380, 300, 360, 220, 370, 330]}
    />
    <PlaceholderRows
      left={60}
      top={1004}
      rows={[520, 590, 470, 610, 280, 540, 500, 380]}
    />
    <PlaceholderRows
      left={640}
      top={1004}
      rows={[340, 360, 310, 380, 240, 350, 300, 220]}
    />

    {/* The strike. The component pins a white background — here that is the
        page it is standing on, so the band is invisible and the line reads as
        an edit made on the document itself. */}
    <div
      style={{ position: "absolute", left: 0, right: 0, top: 800, height: 172 }}
    >
      <StrikethroughReplace
        from="Doc → HTML → paste → deploy"
        to="One click"
        fontSize={62}
        fontWeight={700}
        color={INK}
        lineColor="#ef4444"
      />
    </div>
  </AbsoluteFill>
);

// ─────────────────────────────────────────────────────────────────────────
// BEAT 3 — the demo. One action, start to finish: a draft is published, the
// live page renders, the toast confirms. Seven seconds is the longest beat
// in the film on purpose.
// ─────────────────────────────────────────────────────────────────────────

const CARD_X = 60;
const CARD_W = 960;
const CARD_Y = 396;
const CARD_H = 764;

const PUBLISH_CX = 838;
const PUBLISH_CY = 1090;

// The remocn UI primitives are authored at product scale — a `lg` button is
// 48px tall, a toast 356px wide, which on a 1080-wide vertical stage is a
// control nobody can read. They get scaled about their own centre; the cursor
// still lands on the same point because the point is the box's centre.
const UiScale: React.FC<{
  cx: number;
  cy: number;
  w: number;
  h: number;
  scale: number;
  children: React.ReactNode;
}> = ({ cx, cy, w, h, scale, children }) => (
  <div
    style={{
      position: "absolute",
      left: cx - w / 2,
      top: cy - h / 2,
      width: w,
      height: h,
      transform: `scale(${scale})`,
      transformOrigin: "50% 50%",
    }}
  >
    {children}
  </div>
);

const DraftBody: React.FC<{ opacity: number }> = ({ opacity }) => (
  <div style={{ opacity }}>
    <div
      style={{
        position: "absolute",
        left: CARD_X + 44,
        top: CARD_Y + 116,
        display: "flex",
        alignItems: "center",
        gap: 18,
      }}
    >
      <span
        style={{
          fontFamily: SANS_STACK,
          fontSize: 56,
          fontWeight: 700,
          color: INK,
          letterSpacing: "-0.03em",
        }}
      >
        v2.4.0
      </span>
      <span
        style={{
          fontFamily: SANS_STACK,
          fontSize: 22,
          fontWeight: 600,
          color: "#92400e",
          background: "#fef3c7",
          borderRadius: 999,
          padding: "8px 18px",
          letterSpacing: "0.04em",
        }}
      >
        DRAFT
      </span>
    </div>
    {[
      "Scheduled publishing",
      "Markdown import",
      "Faster search",
    ].map((line, i) => (
      <div
        key={line}
        style={{
          position: "absolute",
          left: CARD_X + 44,
          top: CARD_Y + 228 + i * 76,
          display: "flex",
          alignItems: "center",
          gap: 18,
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: 999,
            background: MUTED,
          }}
        />
        <span
          style={{
            fontFamily: SANS_STACK,
            fontSize: 34,
            fontWeight: 500,
            color: "#374151",
          }}
        >
          {line}
        </span>
      </div>
    ))}
  </div>
);

const LiveBody: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <div
      style={{
        position: "absolute",
        left: CARD_X + 44,
        top: CARD_Y + 116,
        display: "flex",
        alignItems: "center",
        gap: 18,
        opacity: interpolate(frame, [0, 10], [0, 1], clampOpts),
      }}
    >
      <span
        style={{
          fontFamily: SANS_STACK,
          fontSize: 56,
          fontWeight: 700,
          color: INK,
          letterSpacing: "-0.03em",
        }}
      >
        v2.4.0
      </span>
      <span
        style={{
          fontFamily: SANS_STACK,
          fontSize: 22,
          fontWeight: 600,
          color: "#166534",
          background: "#dcfce7",
          borderRadius: 999,
          padding: "8px 18px",
          letterSpacing: "0.04em",
        }}
      >
        LIVE
      </span>
    </div>
    {[
      "Scheduled publishing",
      "Markdown import",
      "Faster search",
    ].map((line, i) => {
      // Entrances travel on X — a baseline that snaps a pixel at a time is
      // the house's oldest legibility bug.
      const local = frame - 4 - i * 5;
      const o = interpolate(local, [0, 14], [0, 1], {
        ...clampOpts,
        easing: EASE_OUT,
      });
      const x = interpolate(local, [0, 16], [26, 0], {
        ...clampOpts,
        easing: EASE_OUT,
      });
      return (
        <div
          key={line}
          style={{
            position: "absolute",
            left: CARD_X + 44,
            top: CARD_Y + 228 + i * 76,
            display: "flex",
            alignItems: "center",
            gap: 18,
            opacity: o,
            transform: `translateX(${x}px)`,
          }}
        >
          <svg width={26} height={26} viewBox="0 0 24 24" fill="none">
            <path
              d="M5 12.5l4.5 4.5L19 7"
              stroke="#16a34a"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span
            style={{
              fontFamily: SANS_STACK,
              fontSize: 34,
              fontWeight: 500,
              color: "#374151",
            }}
          >
            {line}
          </span>
        </div>
      );
    })}
    <div
      style={{
        position: "absolute",
        left: CARD_X + 44,
        top: CARD_Y + 476,
        display: "flex",
        alignItems: "center",
        gap: 14,
        opacity: interpolate(frame, [18, 30], [0, 1], clampOpts),
        background: "#f3f4f6",
        borderRadius: 12,
        padding: "14px 22px",
      }}
    >
      <span
        style={{
          fontFamily: MONO_STACK,
          fontSize: 26,
          color: "#374151",
        }}
      >
        shipnote.dev/changelog
      </span>
    </div>
  </>
);

const BeatDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 170, mass: 0.7 },
    durationInFrames: 20,
  });
  const cardScale = interpolate(enter, [0, 1], [0.92, 1]);

  // `simulated-cursor` travels at a fixed 24 frames per leg with no easing —
  // constant velocity is the exact tell that gives a faked screen recording
  // away, which is why this uses the cursor-path hook instead (same finding
  // as TUT-04; still worth fixing upstream).
  const cursor = useCursorPath([
    { at: 0, x: 300, y: 1010 },
    { at: 84, x: PUBLISH_CX, y: PUBLISH_CY, duration: 54, easing: "inOut" },
    { at: 88, x: PUBLISH_CX, y: PUBLISH_CY, click: true, duration: 4 },
  ]);

  const button = useButtonTransition(
    [
      { at: 66, state: "hover", duration: 10 },
      { at: 86, state: "press", duration: 4 },
      { at: 92, state: "loading", duration: 8 },
      { at: 132, state: "success", duration: 12 },
    ],
    { mode: "light", primary: PRIMARY },
  );

  const toast = useToastTransition([{ at: 150, state: "visible", duration: 14 }], {});

  const published = frame >= 112;
  const draftOpacity = interpolate(frame, [100, 112], [1, 0], clampOpts);

  return (
    <AbsoluteFill style={{ backgroundColor: APP_BG }}>
      <div
        style={{
          position: "absolute",
          left: CARD_X,
          top: CARD_Y,
          width: CARD_W,
          height: CARD_H,
          borderRadius: 28,
          background: PAPER,
          border: `1px solid ${HAIRLINE}`,
          boxShadow: "0 30px 70px rgba(15, 23, 42, 0.10)",
          transform: cardScale === 1 ? undefined : `scale(${cardScale})`,
          transformOrigin: "50% 50%",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: 76,
            borderBottom: `1px solid ${HAIRLINE}`,
            display: "flex",
            alignItems: "center",
            paddingLeft: 32,
            gap: 12,
          }}
        >
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div
              key={c}
              style={{ width: 13, height: 13, borderRadius: 999, background: c }}
            />
          ))}
          <span
            style={{
              marginLeft: 20,
              fontFamily: SANS_STACK,
              fontSize: 30,
              fontWeight: 700,
              color: INK,
              letterSpacing: "-0.01em",
            }}
          >
            Shipnote
          </span>
        </div>
        {/* footer rail — the one control lives here */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: CARD_H - 142,
            height: 1,
            background: HAIRLINE,
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: CARD_X + 44,
          top: PUBLISH_CY - 20,
          fontFamily: SANS_STACK,
          fontSize: 26,
          fontWeight: 500,
          color: MUTED,
        }}
      >
        {frame >= 112 ? "Published just now" : "Draft saved 2m ago"}
      </div>

      {published ? (
        <LiveBody frame={frame - 112} />
      ) : (
        <DraftBody opacity={draftOpacity} />
      )}

      {/* One control on screen, and the action runs it end to end. */}
      <UiScale cx={PUBLISH_CX} cy={PUBLISH_CY} w={260} h={70} scale={2.1}>
        <Button
          label="Publish"
          size="lg"
          style={button}
          primary={PRIMARY}
          align="center"
        />
      </UiScale>

      <UiScale cx={706} cy={1284} w={392} h={120} scale={1.7}>
        <Toast
          title="Published"
          description="Live at shipnote.dev/changelog"
          variant="success"
          style={toast}
          mode="light"
        />
      </UiScale>

      <Cursor style={cursor} variant="arrow" size={56} mode="light" />
    </AbsoluteFill>
  );
};

// ─────────────────────────────────────────────────────────────────────────
// BEAT 4 — name it, ask for it. One button, never two.
// ─────────────────────────────────────────────────────────────────────────

const BeatCta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: frame - 20,
    fps,
    config: { damping: 16, stiffness: 200, mass: 0.6 },
    durationInFrames: 18,
  });
  const button = useButtonTransition([], { mode: "light", primary: PRIMARY });

  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      <div
        style={{ position: "absolute", left: 60, right: 60, top: 690, height: 170 }}
      >
        <TrackingIn
          text="Shipnote"
          fontSize={132}
          fontWeight={700}
          color={INK}
          startTracking={0.36}
          startBlur={10}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 876,
          height: 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: interpolate(frame, [14, 28], [0, 1], clampOpts),
        }}
      >
        <span
          style={{
            fontFamily: SANS_STACK,
            fontSize: 34,
            fontWeight: 500,
            color: MUTED,
          }}
        >
          Changelogs your users actually read
        </span>
      </div>
      <div
        style={{
          opacity: interpolate(frame, [20, 30], [0, 1], clampOpts),
        }}
      >
        <UiScale
          cx={540}
          cy={1046}
          w={300}
          h={70}
          scale={2.1 * interpolate(pop, [0, 1], [0.86, 1])}
        >
          <Button
            label="Start free"
            size="lg"
            style={button}
            primary={PRIMARY}
            align="center"
          />
        </UiScale>
      </div>
      <Confetti
        startFrame={30}
        particleCount={30}
        lifetime={64}
        originX={0.5}
        originY={0.56}
        power={13}
        seed={7}
      />
    </AbsoluteFill>
  );
};

// ─────────────────────────────────────────────────────────────────────────
// Sign-off.
// ─────────────────────────────────────────────────────────────────────────

const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

const OutroLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 18], [0, 1], {
    ...clampOpts,
    easing: EASE_OUT,
  });
  const x = interpolate(p, [0, 1], [28, 0]);
  const blur = interpolate(p, [0, 1], [10, 0]);
  const fontSize = 104;
  return (
    <div
      style={{
        position: "absolute",
        left: 190,
        right: 190,
        top: 780,
        height: 200,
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
};

const TailCard: React.FC = () => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [36, 44], [1, 0], clampOpts);
  return (
    <AbsoluteFill style={{ backgroundColor: GROUND }}>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 800,
          height: 140,
          opacity: out,
        }}
      >
        <Sequence from={TAIL_LINE_AT} layout="none">
          <MicroScaleFade
            text="Save this for your next launch"
            fontSize={62}
            fontWeight={700}
            color={WHITE}
            speed={1.4}
          />
        </Sequence>
      </div>
      <Sequence from={LOCKUP_AT - TAIL_AT} layout="none">
        <OutroLockup />
      </Sequence>
    </AbsoluteFill>
  );
};

// ─────────────────────────────────────────────────────────────────────────

export const Tut05AnatomyOfADemoDemo: React.FC = () => {
  return (
    <AbsoluteFill
      style={
        {
          backgroundColor: GROUND,
          // The remocn text components hardcode `var(--font-geist-sans)` at
          // the front of an inline font stack, which no class can override —
          // but a custom property inherits, so declaring it here puts every
          // one of them on the series face.
          "--font-geist-sans": SANS_FAMILY,
        } as React.CSSProperties
      }
    >
      {/* The footage. Sequence lengths are chosen so the demo's own clock
          starts at f30 and each beat lands on its real duration even though
          the push-through overlaps twelve frames of the join. */}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={42}>
          <HookCard />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={pushThrough({ zoom: 2.2, blur: 12 })}
          timing={linearTiming({ durationInFrames: 12 })}
        />
        <TransitionSeries.Sequence durationInFrames={60}>
          <BeatHook />
        </TransitionSeries.Sequence>
        {/* live joins — a real 15-second demo cuts between its beats */}
        <TransitionSeries.Sequence durationInFrames={90}>
          <BeatProblem />
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence durationInFrames={210}>
          <BeatDemo />
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence durationInFrames={100}>
          <BeatCta />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 10 })}
        />
        <TransitionSeries.Sequence durationInFrames={72}>
          <TailCard />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* The analysis layer, above the footage and outside every transition:
          the bar is in every frame of the film and nothing ever covers it. */}
      {BEATS.map((b) => (
        <Sequence
          key={b.name}
          from={DEMO_AT + b.at}
          durationInFrames={b.len}
          layout="none"
        >
          <BeatMarker label={b.label} rule={b.rule} />
        </Sequence>
      ))}
      <TimelinePanel />
    </AbsoluteFill>
  );
};
