import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";

import { pushThrough } from "@/components/remocn/push-through";
import { focusPull } from "@/components/remocn/focus-pull";
import { seamlessZoom } from "@/demos/introducing-vercel/seamless-zoom";

import { paneSplit } from "./pane-split";
import { RemocnMarkDraw } from "./logo";
import {
  ActivityLine,
  AppWindow,
  AssistantText,
  Composer,
  Pane,
  PaneDivider,
  PaneHeader,
  PermissionCard,
  PreviewPane,
  ProjectsPane,
  ThinkingMarker,
  UserBubble,
  CHAT_W,
  WIN_H,
  WIN_W,
  previewStageRect,
  riseStyle,
  type DiffLine,
} from "./chrome";
import {
  BORDER,
  CYAN,
  FAINT,
  HEADING,
  INK,
  MONO,
  MUTED,
  SANS,
  STAGE,
  clampOpts,
} from "./theme";

// ---------------------------------------------------------------------------
// Scene timings (frames @ 30fps). Transitions overlap their neighbours.
// ---------------------------------------------------------------------------
const S_HOOK = 190;
const T_SPLIT = 24; // pane-split — the NEW registry transition, used once
const S_INTRO = 150;
const T_PUSH = 18; // push-through — the dive into the product
const S_APP = 600; // ONE continuous session: chat → approval → preview
const T_ZOOM = 30; // seamless-zoom — the dive into the preview. The recursion.
const S_REC = 150;
const T_FOCUS_A = 16;
const S_TRUTH = 200;
const T_FOCUS_B = 16;
const S_OUTRO = 170;

export const INTRODUCING_REMOCN_STUDIO_DURATION =
  S_HOOK +
  S_INTRO +
  S_APP +
  S_REC +
  S_TRUTH +
  S_OUTRO -
  (T_SPLIT + T_PUSH + T_ZOOM + T_FOCUS_A + T_FOCUS_B);

// Absolute scene starts — the rail overlaps transitions, so these are the
// cumulative offsets. The app scene and the recursion scene both need them:
// the film-inside-the-film must run on ONE clock across the cut, or the
// match is a dissolve rather than the same pixels continuing.
const OFF_APP = S_HOOK - T_SPLIT + S_INTRO - T_PUSH; // 298
const OFF_REC = OFF_APP + S_APP - T_ZOOM; // 868
/** local frame in the app scene where the compile starts */
const PREVIEW_BUILDING = 418;
/** local frame in the app scene where the preview goes live */
const PREVIEW_READY = 456;
/** absolute frame the film-inside-the-film starts playing */
const FILM_EPOCH = OFF_APP + PREVIEW_READY;
/**
 * The player does not start the inner film at frame 0 — it joins it already
 * running, the way a Remotion player picks up a composition mid-loop. Without
 * this the pull-back beat frames a preview that is still almost blank.
 */
const FILM_LEAD = 34;

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

/** Character-accurate typing. Returns the substring visible at `frame`. */
const typed = (text: string, frame: number, start: number, cps = 1.6) => {
  if (frame < start) return "";
  return text.slice(0, Math.floor(Math.min((frame - start) * cps, text.length)));
};

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(118% 118% at 50% 46%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.5) 100%)",
      pointerEvents: "none",
    }}
  />
);

// ---------------------------------------------------------------------------
// Scene 1 — the hook. What "I want a video" used to cost.
// ---------------------------------------------------------------------------

const HOOK_WALL = [
  "$ npx create-video@latest",
  "  src/Root.tsx",
  "  src/Main.tsx",
  '  <Composition id="Main" durationInFrames={150} … />',
  "$ npx remotion studio",
  "$ npx remotion render Main out/video.mp4",
  "  bundling  ████████████░░░░  62%",
];

const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Line one leaves before line two arrives — never a crossfade.
  const oneOut = interpolate(frame, [44, 60], [0, 1], {
    ...clampOpts,
    easing: Easing.in(Easing.quad),
  });
  const twoOut = interpolate(frame, [98, 114], [0, 1], {
    ...clampOpts,
    easing: Easing.in(Easing.quad),
  });

  // The wall dims the second line rather than replacing it: the terminal is
  // what the sentence turns into.
  const wallIn = interpolate(frame, [104, 120], [0, 1], clampOpts);

  const oneRise = riseStyle(frame, 6, fps, 18);
  const twoRise = riseStyle(frame, 64, fps, 18);

  return (
    <AbsoluteFill style={{ background: STAGE }}>
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {frame < 62 ? (
          <div
            style={{
              ...oneRise,
              color: INK,
              fontFamily: HEADING,
              fontSize: 46,
              fontWeight: 500,
              opacity: (oneRise.opacity as number) * (1 - oneOut),
              transform: `translateY(${interpolate(oneOut, [0, 1], [0, -22])}px)`,
            }}
          >
            You know the video you want.
          </div>
        ) : (
          <div
            style={{
              ...twoRise,
              color: INK,
              fontFamily: HEADING,
              fontSize: 46,
              fontWeight: 500,
              opacity: (twoRise.opacity as number) * (1 - twoOut * 0.72),
              transform: `translateY(${interpolate(twoOut, [0, 1], [0, -104])}px)`,
            }}
          >
            Then you open a terminal.
          </div>
        )}
      </AbsoluteFill>

      {/* the wall of everything that sentence used to mean */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          opacity: wallIn,
          paddingTop: 120,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 9,
            width: 560,
          }}
        >
          {HOOK_WALL.map((line, i) => {
            const at = 106 + i * 6;
            const s = spring({
              config: { damping: 200 },
              durationInFrames: 22,
              fps,
              frame: frame - at,
            });
            return (
              <div
                key={line}
                style={{
                  color: line.startsWith("$") ? MUTED : FAINT,
                  fontFamily: MONO,
                  fontSize: 15,
                  opacity: interpolate(frame, [at, at + 10], [0, 1], clampOpts),
                  transform: `translateY(${interpolate(s, [0, 1], [10, 0])}px)`,
                  whiteSpace: "pre",
                }}
              >
                {line}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// The intro card — ALSO the film that plays inside the app's preview later.
// It is one component so the recursion is literally the same pixels.
// ---------------------------------------------------------------------------

const IntroCard: React.FC<{ frame: number }> = ({ frame }) => {
  const drift = interpolate(frame, [0, 240], [0, -6], clampOpts);

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        background: STAGE,
        flexDirection: "column",
        justifyContent: "center",
        transform: `translateY(${drift}px)`,
      }}
    >
      <RemocnMarkDraw
        color={INK}
        drawDur={44}
        drawStart={2}
        fillDur={30}
        fillStart={26}
        frame={frame}
        size={78}
      />
      <div
        style={{
          color: INK,
          fontFamily: HEADING,
          fontSize: 54,
          fontWeight: 500,
          marginTop: 30,
          opacity: interpolate(frame, [34, 52], [0, 1], clampOpts),
          transform: `translateY(${interpolate(frame, [34, 58], [12, 0], {
            ...clampOpts,
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          })}px)`,
        }}
      >
        remocn studio
      </div>
      <div
        style={{
          color: MUTED,
          fontFamily: SANS,
          fontSize: 20,
          lineHeight: 1.55,
          marginTop: 18,
          maxWidth: 740,
          opacity: interpolate(frame, [56, 78], [0, 1], clampOpts),
          textAlign: "center",
          transform: `translateY(${interpolate(frame, [56, 84], [10, 0], {
            ...clampOpts,
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          })}px)`,
        }}
      >
        A local desktop app that turns “I want a video” into a real Remotion
        project.
      </div>
    </AbsoluteFill>
  );
};

const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      <IntroCard frame={frame} />
      <Vignette />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Scene 3 — one continuous session inside the app.
// ---------------------------------------------------------------------------

const PROMPT = "An intro for our launch — logo, three feature cards, a close.";

const ROOT_DIFF: DiffLine[] = [
  { mark: " ", text: "  <Series>" },
  { mark: "-", text: "    <Series.Sequence durationInFrames={90}>" },
  { mark: "-", text: "      <Placeholder />" },
  { mark: "+", text: "    <Series.Sequence durationInFrames={120}>" },
  { mark: "+", text: "      <LogoScene />" },
  { mark: " ", text: "    </Series.Sequence>" },
  { mark: "+", text: "    <Series.Sequence durationInFrames={180}>" },
  { mark: "+", text: "      <FeatureCards />" },
  { mark: "+", text: "    </Series.Sequence>" },
];

type Act = {
  at: number;
  name: string;
  target: string;
  done: number;
};

const ACTS: Act[] = [
  { at: 206, done: 220, name: "Read", target: "package.json" },
  { at: 226, done: 244, name: "Write", target: "src/scenes/LogoScene.tsx" },
  { at: 246, done: 266, name: "Write", target: "src/scenes/FeatureCards.tsx" },
  { at: 268, done: 300, name: "Edit", target: "src/Main.tsx" },
];

/** camera keyframes: [local frame, scale, focus x, focus y] in stage coords */
const CAM: [number, number, number, number][] = [
  [0, 0.84, 640, 360],
  [30, 0.84, 640, 360],
  [98, 1.5, 556, 398],
  [300, 1.5, 556, 428],
  [420, 1.55, 556, 468],
  [470, 1.55, 556, 468],
  // Pull all the way back and HOLD: the finished preview has to be read as
  // playing for a beat before the dive, or the recursion lands on a still.
  [522, 0.84, 640, 360],
];

const camAt = (f: number) => {
  const frames = CAM.map((c) => c[0]);
  const ease = {
    ...clampOpts,
    easing: Easing.bezier(0.5, 0, 0.18, 1),
  };
  return {
    fx: interpolate(
      f,
      frames,
      CAM.map((c) => c[2]),
      ease,
    ),
    fy: interpolate(
      f,
      frames,
      CAM.map((c) => c[3]),
      ease,
    ),
    s: interpolate(
      f,
      frames,
      CAM.map((c) => c[1]),
      ease,
    ),
  };
};

/**
 * Where the preview stage lands on screen once the camera has settled.
 * The seamless-zoom dive is measured against THIS rect, so the camera is
 * deliberately frozen from local 516 to the end of the scene.
 */
export const previewScreenRect = () => {
  const r = previewStageRect();
  const winX = (1280 - WIN_W) / 2;
  const winY = (720 - WIN_H) / 2;
  const { s } = camAt(S_APP);
  const x0 = winX + r.x;
  const y0 = winY + r.y;
  return {
    height: r.height * s,
    width: r.width * s,
    x: 640 + s * (x0 - 640),
    y: 360 + s * (y0 - 360),
  };
};

const ChatPaneBody: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const sent = frame >= 128;
  const composerText = sent ? "" : typed(PROMPT, frame, 76, 1.5);
  const emptyOut = interpolate(frame, [118, 132], [1, 0], clampOpts);

  // The Edit line opens into its diff, one row at a time.
  const diffOpen = frame >= 286;
  const diffRows = Math.floor(
    interpolate(frame, [288, 318], [0, ROOT_DIFF.length], clampOpts),
  );

  // Bash — running through the approval, resolved after it.
  const bashAt = 322;
  const approved = frame >= 408;
  const bashOut = Math.floor(interpolate(frame, [414, 426], [0, 2], clampOpts));

  // The permission card owns the lower half while it is up.
  const permIn = spring({
    config: { damping: 26, stiffness: 220 },
    durationInFrames: 22,
    fps,
    frame: frame - 344,
  });
  const permOut = interpolate(frame, [412, 426], [1, 0], clampOpts);
  const permVisible = frame >= 344 && frame < 426;
  const highlight = frame >= 388 ? 0 : -1;

  return (
    <Pane width={CHAT_W}>
      <PaneHeader title={sent ? "Launch intro" : "New session"} />
      <div
        style={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          minHeight: 0,
          position: "relative",
        }}
      >
        {/* empty state */}
        {emptyOut > 0.01 ? (
          <AbsoluteFill
            style={{
              alignItems: "center",
              flexDirection: "column",
              gap: 10,
              justifyContent: "center",
              opacity: emptyOut,
              paddingBottom: 90,
              paddingLeft: 40,
              paddingRight: 40,
            }}
          >
            <RemocnMarkDraw
              color={INK}
              drawDur={30}
              drawStart={16}
              fillDur={22}
              fillStart={30}
              frame={frame}
              size={34}
            />
            <div
              style={{
                ...riseStyle(frame, 44, fps, 10),
                color: INK,
                fontFamily: HEADING,
                fontSize: 22,
                fontWeight: 500,
              }}
            >
              What should we make?
            </div>
            <div
              style={{
                ...riseStyle(frame, 54, fps, 10),
                color: MUTED,
                fontFamily: SANS,
                fontSize: 12.5,
                lineHeight: 1.55,
                maxWidth: 330,
                textAlign: "center",
              }}
            >
              Describe the video you want and Claude builds it as real Remotion
              components in your project.
            </div>
          </AbsoluteFill>
        ) : null}

        {/* transcript — bottom-anchored and clipped, the way the app's own
            scroller behaves once a turn outgrows the pane */}
        <div
          style={{
            display: "flex",
            flex: 1,
            flexDirection: "column",
            gap: 11,
            justifyContent: "flex-end",
            minHeight: 0,
            overflow: "hidden",
            padding: "18px 24px 0",
          }}
        >
          <UserBubble
            opacity={interpolate(frame, [128, 140], [0, 1], clampOpts)}
            text={PROMPT}
          />

          {frame >= 146 && frame < 190 ? (
            <ThinkingMarker
              frame={frame}
              opacity={interpolate(frame, [146, 156], [0, 1], clampOpts)}
            />
          ) : null}

          {frame >= 186 ? (
            <AssistantText
              opacity={interpolate(frame, [186, 198], [0, 1], clampOpts)}
              text={typed(
                "I'll add two scenes and wire them into Main.",
                frame,
                190,
                1.9,
              )}
            />
          ) : null}

          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            {ACTS.map((a) => {
              if (frame < a.at) return null;
              const isEdit = a.name === "Edit";
              return (
                <ActivityLine
                  diff={isEdit ? ROOT_DIFF : undefined}
                  key={a.target}
                  name={a.name}
                  opacity={interpolate(
                    frame,
                    [a.at, a.at + 8],
                    [0, 1],
                    clampOpts,
                  )}
                  open={isEdit && diffOpen}
                  revealed={isEdit ? diffRows : 0}
                  state={frame >= a.done ? "done" : "running"}
                  target={a.target}
                  y={interpolate(frame, [a.at, a.at + 12], [7, 0], {
                    ...clampOpts,
                    easing: Easing.bezier(0.16, 1, 0.3, 1),
                  })}
                />
              );
            })}

            {frame >= bashAt ? (
              <ActivityLine
                command={{
                  command: "bun add @remotion/shapes",
                  output: ["installed @remotion/shapes@4.0.481", "done in 1.4s"],
                }}
                name="Bash"
                opacity={interpolate(
                  frame,
                  [bashAt, bashAt + 8],
                  [0, 1],
                  clampOpts,
                )}
                open={approved}
                revealed={bashOut}
                state={approved ? "done" : "running"}
                target="bun add @remotion/shapes"
                y={interpolate(frame, [bashAt, bashAt + 12], [7, 0], {
                  ...clampOpts,
                  easing: Easing.bezier(0.16, 1, 0.3, 1),
                })}
              />
            ) : null}
          </div>
        </div>

        {/* the approval — Bash always asks */}
        {permVisible ? (
          <div style={{ padding: "0 24px 8px" }}>
            <PermissionCard
              chosen={frame >= 400}
              command="bun add @remotion/shapes"
              highlight={highlight}
              opacity={
                interpolate(frame, [344, 356], [0, 1], clampOpts) * permOut
              }
              scale={interpolate(permIn, [0, 1], [0.965, 1])}
            />
          </div>
        ) : null}

        <Composer
          caret={!sent && frame > 70 && Math.floor(frame / 8) % 2 === 0}
          sending={frame >= 128 && frame < 430}
          typed={composerText}
        />
      </div>
    </Pane>
  );
};

const AppScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cam = camAt(frame);

  // The window assembles: title bar first, panes staggered left to right.
  const winIn = spring({
    config: { damping: 200 },
    durationInFrames: 26,
    fps,
    frame: frame - 2,
  });

  const previewPhase =
    frame >= PREVIEW_READY
      ? ("ready" as const)
      : frame >= PREVIEW_BUILDING
        ? ("building" as const)
        : ("idle" as const);
  const percent = interpolate(
    frame,
    [PREVIEW_BUILDING, PREVIEW_READY],
    [4, 100],
    clampOpts,
  );

  const rect = previewStageRect();
  const filmScale = rect.width / 1280;

  return (
    <AbsoluteFill style={{ background: STAGE }}>
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          transform: `translate(${-cam.s * (cam.fx - 640)}px, ${
            -cam.s * (cam.fy - 360)
          }px) scale(${cam.s})`,
        }}
      >
        <div
          style={{
            opacity: interpolate(frame, [0, 10], [0, 1], clampOpts),
            transform: `scale(${interpolate(winIn, [0, 1], [0.97, 1])})`,
          }}
        >
          <AppWindow project="remocn-launch">
            <div
              style={{
                opacity: interpolate(frame, [8, 20], [0, 1], clampOpts),
                transform: `translateX(${interpolate(
                  spring({
                    config: { damping: 200 },
                    durationInFrames: 24,
                    fps,
                    frame: frame - 8,
                  }),
                  [0, 1],
                  [-18, 0],
                )}px)`,
              }}
            >
              <ProjectsPane activeSession="Launch intro" />
            </div>
            <PaneDivider />
            <div
              style={{
                opacity: interpolate(frame, [12, 24], [0, 1], clampOpts),
              }}
            >
              <ChatPaneBody fps={fps} frame={frame} />
            </div>
            <PaneDivider />
            <div
              style={{
                opacity: interpolate(frame, [16, 30], [0, 1], clampOpts),
                transform: `translateX(${interpolate(
                  spring({
                    config: { damping: 200 },
                    durationInFrames: 24,
                    fps,
                    frame: frame - 16,
                  }),
                  [0, 1],
                  [18, 0],
                )}px)`,
              }}
            >
              <PreviewPane percent={percent} phase={previewPhase}>
                {/* the film inside the film — the SAME component the intro
                    card is, on the SAME clock, so the dive is not a cut */}
                <div
                  style={{
                    height: 720,
                    transform: `scale(${filmScale})`,
                    transformOrigin: "0 0",
                    width: 1280,
                  }}
                >
                  <IntroCard frame={frame - PREVIEW_READY + FILM_LEAD} />
                </div>
              </PreviewPane>
            </div>
          </AppWindow>
        </div>
      </AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Scene 4 — the recursion. We are inside the preview now.
// ---------------------------------------------------------------------------

const RecursionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // One clock with the app scene's preview: abs = OFF_REC + frame.
  const filmFrame = OFF_REC + frame - FILM_EPOCH + FILM_LEAD;

  return (
    <AbsoluteFill style={{ background: STAGE }}>
      <IntroCard frame={filmFrame} />
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "flex-end",
          paddingBottom: 96,
        }}
      >
        <div
          style={{
            ...riseStyle(frame, 76, fps, 12),
            color: CYAN,
            fontFamily: MONO,
            fontSize: 17,
          }}
        >
          This one, for instance.
        </div>
      </AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Scene 5 — what the app actually promises.
// ---------------------------------------------------------------------------

const TRUTHS = [
  "Claude writes real TSX, not a spec.",
  "Your project. Your Remotion version.",
  "Your Claude subscription. No API key.",
];

const TruthScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        background: STAGE,
        justifyContent: "center",
        paddingLeft: 190,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
        {TRUTHS.map((t, i) => {
          const at = 16 + i * 46;
          return (
            <div
              key={t}
              style={{
                ...riseStyle(frame, at, fps, 16),
                alignItems: "center",
                display: "flex",
                gap: 20,
              }}
            >
              <div
                style={{
                  background: CYAN,
                  height: 1,
                  opacity: 0.8,
                  width: interpolate(frame, [at + 4, at + 26], [0, 34], {
                    ...clampOpts,
                    easing: Easing.bezier(0.16, 1, 0.3, 1),
                  }),
                }}
              />
              <div
                style={{
                  color: INK,
                  fontFamily: HEADING,
                  fontSize: 34,
                  fontWeight: 500,
                }}
              >
                {t}
              </div>
            </div>
          );
        })}
      </div>
      <Vignette />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Scene 6 — outro.
// ---------------------------------------------------------------------------

const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        background: STAGE,
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <RemocnMarkDraw
        color={INK}
        drawDur={46}
        drawStart={6}
        fillDur={30}
        fillStart={32}
        frame={frame}
        size={84}
      />
      <div
        style={{
          ...riseStyle(frame, 44, fps, 12),
          color: INK,
          fontFamily: HEADING,
          fontSize: 50,
          fontWeight: 500,
          marginTop: 30,
        }}
      >
        remocn studio
      </div>
      <div
        style={{
          ...riseStyle(frame, 62, fps, 10),
          color: MUTED,
          fontFamily: MONO,
          fontSize: 18,
          marginTop: 22,
        }}
      >
        github.com/Remocn/remocn-studio
      </div>
      <div
        style={{
          ...riseStyle(frame, 92, fps, 8),
          borderTop: `1px solid ${BORDER}`,
          color: FAINT,
          fontFamily: SANS,
          fontSize: 13,
          marginTop: 30,
          paddingTop: 16,
        }}
      >
        early prototype · macOS
      </div>
      <Vignette />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// The film
// ---------------------------------------------------------------------------

export const IntroducingRemocnStudioDemo: React.FC = () => {
  const dive = previewScreenRect();

  return (
    <AbsoluteFill style={{ background: STAGE }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={S_HOOK}>
          <HookScene />
        </TransitionSeries.Sequence>

        {/* the app's own geometry cleaves the terminal open */}
        <TransitionSeries.Transition
          presentation={paneSplit({ at: 0.5, travel: 0.66 })}
          timing={linearTiming({ durationInFrames: T_SPLIT })}
        />

        <TransitionSeries.Sequence durationInFrames={S_INTRO}>
          <IntroScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={pushThrough({ blur: 8, zoom: 0.16 })}
          timing={linearTiming({ durationInFrames: T_PUSH })}
        />

        <TransitionSeries.Sequence durationInFrames={S_APP}>
          <AppScene />
        </TransitionSeries.Sequence>

        {/* the recursion: the camera falls into the preview and the preview
            keeps playing — the same pixels, so it cannot be a cut */}
        <TransitionSeries.Transition
          presentation={seamlessZoom({
            crossover: 0.52,
            inRect: { height: 720, width: 1280, x: 0, y: 0 },
            outRect: dive,
          })}
          timing={linearTiming({ durationInFrames: T_ZOOM })}
        />

        <TransitionSeries.Sequence durationInFrames={S_REC}>
          <RecursionScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={focusPull({ blur: 14 })}
          timing={linearTiming({ durationInFrames: T_FOCUS_A })}
        />

        <TransitionSeries.Sequence durationInFrames={S_TRUTH}>
          <TruthScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={focusPull({ blur: 14 })}
          timing={linearTiming({ durationInFrames: T_FOCUS_B })}
        />

        <TransitionSeries.Sequence durationInFrames={S_OUTRO}>
          <OutroScene />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
