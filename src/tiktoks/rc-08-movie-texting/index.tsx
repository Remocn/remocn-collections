import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { MessageBubble } from "@/components/remocn/message-bubble";
import { ShaderGrainGradient } from "@/components/remocn/shader-grain-gradient";
import { TypingIndicator } from "@/components/remocn/typing-indicator";
import { useMessageBubbleTransition } from "@/components/remocn/use-message-bubble-transition";

// RC-08 — Movie Texting (REM-67). "Recreations", episode 8.
//
// The reference is a film text-message scene: bubbles composited over the
// shot, no phone anywhere, and two typing indicators that start and stop
// without sending. Silence does the acting — half this film is an empty
// grainy frame, and the pauses are the longest thing in it.
//
// `imessage-chat-flow` is not that. It renders a whole phone screen — 460px
// mobile column, translucent nav bar with a back chevron, contact header,
// composer, "Delivered" receipt, iMessage blue — which is platform chrome the
// brief excludes and a recognisable product screen its legal note forbids.
// Worse for this film: its typing indicators are scheduled between messages
// and always resolve INTO one, so a false start that sends nothing cannot be
// expressed at all. Same answer as RC-07: compose the thread from
// `message-bubble` + `typing-indicator`, scaled up for the stage.
//
// f20 "you up?" · f75 and f150 the two false starts · f215 the reply · f248
// the joke · f305 the credit, spoken inside the thread · f348 the bubbles
// clear and the lockup lands on the frame f0 opens on.
export const RC08_MOVIE_TEXTING_DURATION = 390;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "700"],
});

const SANS_STACK = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;

const SENT = "#1f6feb";
const SENT_FG = "#ffffff";
const RECEIVED = "#2b2d33";
const RECEIVED_FG = "#f0f1f4";
const DOTS = "#9aa0ab";
const WHITE = "#fafafa";

const SENT_AT = 20;
const DOTS1_AT = 75;
const DOTS1_END = 118;
const DOTS2_AT = 150;
const DOTS2_END = 190;
const REPLY1_AT = 215;
const REPLY2_AT = 248;
const CREDIT_AT = 305;
const CLEAR_AT = 348;
const LOCKUP_AT = 362;

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);

// message-bubble is built for a ~460px chat mock (14px type, 10×14 padding),
// so on a 1080 stage it is scaled as a whole rather than restyled — the house
// pattern since RC-07.
const BUBBLE_SCALE = 3;
const ROW_INSET = 70;
const ROW_UNITS = (1080 - ROW_INSET * 2) / BUBBLE_SCALE;

// Fixed rows, not a growing stack. Film bubbles are composited onto the
// picture at rest; a thread that reflows on every arrival is a phone.
// A scaled bubble is ~106px tall, so these rows leave ~90px between speakers
// and ~45px inside the double-text pair — the pair still reads as one breath,
// but nothing touches.
const ROW_SENT = 660;
const ROW_REPLY1 = 860;
const ROW_REPLY2 = 1030;
const ROW_CREDIT = 1220;

// The clear-out. Each row carries its own drift and fade — never a full-frame
// wrapper with opacity, which above a WebGL backdrop drops the shader and
// everything painted before it out of the composite.
const useClear = (order: number) => {
  const frame = useCurrentFrame();
  const start = CLEAR_AT + order * 3;
  return {
    opacity: interpolate(frame, [start, start + 14], [1, 0], clampOpts),
    drift: interpolate(frame, [start, start + 20], [0, -180], {
      ...clampOpts,
      easing: Easing.in(Easing.cubic),
    }),
    blur: interpolate(frame, [start, start + 16], [0, 9], clampOpts),
  };
};

const BubbleRow: React.FC<{
  align: "flex-start" | "flex-end";
  top: number;
  order: number;
  children: React.ReactNode;
}> = ({ align, top, order, children }) => {
  const clear = useClear(order);
  return (
    <div
      style={{
        position: "absolute",
        left: ROW_INSET,
        right: ROW_INSET,
        top,
        display: "flex",
        justifyContent: align,
        opacity: clear.opacity,
        transform: `translateY(${clear.drift}px)`,
        filter: clear.blur > 0.05 ? `blur(${clear.blur}px)` : undefined,
      }}
    >
      <div
        style={{
          width: ROW_UNITS,
          transform: `scale(${BUBBLE_SCALE})`,
          transformOrigin: align === "flex-end" ? "100% 0%" : "0% 0%",
        }}
      >
        {children}
      </div>
    </div>
  );
};

const SentBubble: React.FC<{
  at: number;
  top: number;
  order: number;
  children: React.ReactNode;
}> = ({ at, top, order, children }) => {
  const style = useMessageBubbleTransition([
    { at, state: "visible", duration: 13 },
  ]);
  return (
    <BubbleRow align="flex-end" top={top} order={order}>
      <MessageBubble
        variant="outgoing"
        style={style}
        maxWidth="88%"
        theme={{ primary: SENT, primaryForeground: SENT_FG }}
      >
        {children}
      </MessageBubble>
    </BubbleRow>
  );
};

const ReceivedBubble: React.FC<{
  at: number;
  top: number;
  order: number;
  children: React.ReactNode;
}> = ({ at, top, order, children }) => {
  const style = useMessageBubbleTransition([
    { at, state: "visible", duration: 13 },
  ]);
  return (
    <BubbleRow align="flex-start" top={top} order={order}>
      <MessageBubble
        variant="incoming"
        style={style}
        maxWidth="92%"
        theme={{ muted: RECEIVED, foreground: RECEIVED_FG }}
      >
        {children}
      </MessageBubble>
    </BubbleRow>
  );
};

// A false start. It arrives like a message is coming and then simply stops —
// no send, no fade-to-something. The exit is quicker than the entrance
// because someone deleting what they wrote does not linger.
const FalseStart: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const style = useMessageBubbleTransition([
    { at: 0, state: "visible", duration: 12 },
    { at: to - from, state: "hidden", duration: 6 },
  ]);
  return (
    <BubbleRow align="flex-start" top={ROW_REPLY1} order={1}>
      <MessageBubble
        variant="incoming"
        style={style}
        theme={{ muted: RECEIVED, foreground: RECEIVED_FG }}
      >
        <TypingIndicator color={DOTS} size={7} gap={5} />
      </MessageBubble>
    </BubbleRow>
  );
};

const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

// The only element in the film that is not the conversation.
const OutroLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 18], [0, 1], {
    ...clampOpts,
    easing: EASE_OUT,
  });
  const x = interpolate(p, [0, 1], [28, 0]);
  const blur = interpolate(p, [0, 1], [10, 0]);
  const fontSize = 96;
  return (
    <div
      style={{
        position: "absolute",
        left: 190,
        right: 190,
        top: 890,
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
};

// The shot. Almost still on purpose: one cosine cycle of shader time across
// the whole film, so the field's position and velocity are both continuous at
// the wrap and the drift never has to restart.
const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t =
    0.42 * (1 - Math.cos((2 * Math.PI * frame) / RC08_MOVIE_TEXTING_DURATION));
  const speed = frame <= 0 ? 0 : (t * fps) / frame;
  return (
    <ShaderGrainGradient
      speed={speed}
      colorBack="#07070a"
      colors={["#141824", "#1c2130", "#0a0c12"]}
      softness={0.9}
      intensity={0.14}
      noise={0.42}
    />
  );
};

export const Rc08MovieTextingDemo: React.FC = () => (
  <AbsoluteFill
    style={
      {
        backgroundColor: "#07070a",
        "--font-geist-sans": SANS_FAMILY,
      } as React.CSSProperties
    }
  >
    <Backdrop />
    {/* Vignette. Alpha lives inside the gradient's colours — a full-frame
        layer with CSS opacity over the shader would drop it. */}
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(120% 90% at 50% 46%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.55) 62%, rgba(0,0,0,0.86) 100%)",
      }}
    />

    <SentBubble at={SENT_AT} top={ROW_SENT} order={0}>
      you up?
    </SentBubble>

    <Sequence
      from={DOTS1_AT}
      durationInFrames={DOTS1_END - DOTS1_AT + 8}
      layout="none"
    >
      <FalseStart from={DOTS1_AT} to={DOTS1_END} />
    </Sequence>
    <Sequence
      from={DOTS2_AT}
      durationInFrames={DOTS2_END - DOTS2_AT + 8}
      layout="none"
    >
      <FalseStart from={DOTS2_AT} to={DOTS2_END} />
    </Sequence>

    <ReceivedBubble at={REPLY1_AT} top={ROW_REPLY1} order={1}>
      we need to talk
    </ReceivedBubble>
    <ReceivedBubble at={REPLY2_AT} top={ROW_REPLY2} order={2}>
      about your bundle size
    </ReceivedBubble>

    {/* The credit, said in the thread's own voice — the RC-07 rule. */}
    <SentBubble at={CREDIT_AT} top={ROW_CREDIT} order={3}>
      this whole scene is React
    </SentBubble>

    <Sequence from={LOCKUP_AT} layout="none">
      <OutroLockup />
    </Sequence>
  </AbsoluteFill>
);
