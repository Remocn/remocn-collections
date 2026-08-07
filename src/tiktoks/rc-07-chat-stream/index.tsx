import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  random,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { Caret } from "@/components/remocn/caret";
import { TypingIndicator } from "@/components/remocn/typing-indicator";
import { MessageBubble } from "@/components/remocn/message-bubble";
import { useMessageBubbleTransition } from "@/components/remocn/use-message-bubble-transition";
import { useTypewriter } from "@/lib/remocn-ui";

// RC-07 — the assistant thread (REM-63). "Recreations", episode 7.
//
// Style-of only: neutral grey surface, a generic "Assistant" label, no
// third-party mark anywhere — the legal note in the brief, and the reason
// the registry's `chat-gpt` component is not used here (see below).
//
// The tell of this reference is rhythm, not layout: type, pause, dots,
// pause, then a stream that starts fast and settles. Every beat below is
// timed to that and nothing else moves.
export const RC07_CHAT_STREAM_DURATION = 360;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "600"],
});

const SANS_STACK = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;
const MONO_STACK = "ui-monospace, 'SF Mono', Menlo, monospace";

const SURFACE = "#f7f7f8";
const PANEL = "#ffffff";
const BORDER = "#e5e5e7";
const INK = "#0d0d0d";
const MUTED = "#8e8ea0";
const USER_BUBBLE = "#ececf1";

const QUESTION = "Explain how this video was made";
const ANSWER =
  "It's React. Every token you see is interpolate() over a frame count.";
const HOOK_TEXT = "the answer streaming in? it's an animation";

const TYPE_AT = 10;
const SEND_AT = 75;
const DOTS_AT = 105;
const STREAM_AT = 150;
const CREDIT_AT_FRAME = 252;
const RESET_AT = 336;

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// Per-word schedule for a stream. Real ones do not arrive on a metronome:
// each word gets its own dwell, and the base dwell grows across the message
// so the stream starts fast and settles — which is the half of this
// reference that layout alone cannot fake.
type Token = { t: string; mono?: boolean };

function schedule(
  count: number,
  seed: string,
  from: number,
  to: number,
): number[] {
  const out: number[] = [];
  let t = 0;
  for (let i = 0; i < count; i++) {
    out.push(t);
    const base = interpolate(i, [0, Math.max(count - 1, 1)], [from, to], clampOpts);
    const jitter = (random(`${seed}-${i}`) - 0.5) * 3.4;
    t += Math.max(2, base + jitter);
  }
  return out;
}

const WORDS: Token[] = ANSWER.split(" ").map((t) => ({ t }));
const WORD_AT = schedule(WORDS.length, "stream", 4.5, 10);
const STREAM_LENGTH = WORD_AT[WORD_AT.length - 1] + 10;

// The sign-off is not a title card dropped over the UI — it is the
// assistant's own follow-up message, so the film never leaves the thread it
// is about. Component names sit in mono the way inline code does in a real
// answer.
const CREDIT: Token[] = [
  { t: "Made" },
  { t: "with" },
  { t: "React" },
  { t: "—" },
  { t: "typing-indicator", mono: true },
  { t: "·" },
  { t: "message-bubble", mono: true },
  { t: "·" },
  { t: "caret", mono: true },
];
const CREDIT_AT = schedule(CREDIT.length, "credit", 4, 7);
const CREDIT_LENGTH = CREDIT_AT[CREDIT_AT.length - 1] + 10;

// Renders the tokens revealed so far, with the caret trailing the last one.
const StreamedTokens: React.FC<{
  tokens: Token[];
  at: number[];
  local: number;
  total: number;
}> = ({ tokens, at, local, total }) => {
  const shown = tokens.filter((_, i) => local >= at[i]);
  const done = shown.length === tokens.length && local > total;
  return (
    <span>
      {shown.map((tok, i) => (
        <span
          key={`${tok.t}-${i}`}
          style={tok.mono ? { fontFamily: MONO_STACK } : undefined}
        >
          {i > 0 ? " " : ""}
          {tok.t}
        </span>
      ))}
      {/* The caret trails the last token and stops once the message lands —
          a caret still blinking on a finished answer reads as a hung
          request. */}
      {done ? null : (
        <Caret
          color={INK}
          blink={false}
          width={2}
          height={16}
          radius={1}
          marginLeft={3}
        />
      )}
    </span>
  );
};

const Surface: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: SURFACE, fontFamily: SANS_STACK }}>
    {/* Top bar — a generic label, deliberately nobody's product. */}
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        height: 150,
        backgroundColor: PANEL,
        borderBottom: `1px solid ${BORDER}`,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        paddingBottom: 28,
      }}
    >
      <span style={{ fontSize: 34, fontWeight: 600, color: INK }}>
        Assistant
      </span>
    </div>
    {children}
  </AbsoluteFill>
);

// The composer. Typewriter centres its text, so the cadence comes from the
// same primitive the component itself is built on (`useTypewriter`) and the
// line is laid out left-aligned here, the way an input actually behaves.
const Composer: React.FC = () => {
  const frame = useCurrentFrame();
  const cleared = frame >= SEND_AT;
  const tw = useTypewriter(QUESTION, { cps: 16, startFrame: TYPE_AT });
  const text = cleared ? "" : tw.text;
  const empty = text.length === 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 48,
        right: 48,
        bottom: 90,
        minHeight: 132,
        borderRadius: 34,
        backgroundColor: PANEL,
        border: `1px solid ${BORDER}`,
        display: "flex",
        alignItems: "center",
        padding: "0 30px 0 40px",
        gap: 20,
      }}
    >
      <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
        <span
          style={{
            fontSize: 36,
            color: empty ? MUTED : INK,
            letterSpacing: "-0.01em",
            whiteSpace: "pre",
          }}
        >
          {empty ? "Ask anything" : text}
        </span>
        <Caret
          color={INK}
          blink={!tw.typing || cleared}
          width={3}
          height={40}
          radius={2}
          marginLeft={empty ? 4 : 6}
        />
      </div>
      {/* Send affordance — filled once there is something to send. */}
      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: "50%",
          backgroundColor: empty ? "#d9d9de" : INK,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width={32} height={32} viewBox="0 0 24 24" fill="none">
          <title>Send</title>
          <path
            d="M12 19V5M12 5l-6 6M12 5l6 6"
            stroke={empty ? "#8e8ea0" : PANEL}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};

// message-bubble is built for a ~460px chat mock: 14px type, 10×14 padding.
// On a 1080-wide stage it gets scaled up as a whole rather than restyled,
// so its proportions survive — the same treatment the dashboard got in
// AE-07 and the signup form in TUT-04.
const BUBBLE_SCALE = 2.7;
const ROW_INSET = 60;
const ROW_UNITS = (1080 - ROW_INSET * 2) / BUBBLE_SCALE;

const BubbleRow: React.FC<{
  align: "flex-start" | "flex-end";
  top: number;
  children: React.ReactNode;
}> = ({ align, top, children }) => (
  <div
    style={{
      position: "absolute",
      left: ROW_INSET,
      right: ROW_INSET,
      top,
      display: "flex",
      justifyContent: align,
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

// The question, popping into the thread on send.
const UserMessage: React.FC = () => {
  const style = useMessageBubbleTransition([
    { at: SEND_AT, state: "visible", duration: 12 },
  ]);
  return (
    <BubbleRow align="flex-end" top={640}>
      <MessageBubble
        variant="outgoing"
        style={style}
        maxWidth="92%"
        theme={{ primary: USER_BUBBLE, primaryForeground: INK }}
      >
        {QUESTION}
      </MessageBubble>
    </BubbleRow>
  );
};

// One bubble from the dots onward: the thinking beat and the answer are the
// same element, so the stream reads as that bubble filling rather than a
// second thing arriving.
const AssistantMessage: React.FC = () => {
  const frame = useCurrentFrame();
  const style = useMessageBubbleTransition([
    { at: DOTS_AT, state: "visible", duration: 12 },
  ]);
  const streaming = frame >= STREAM_AT;
  const local = frame - STREAM_AT;
  return (
    <BubbleRow align="flex-start" top={810}>
      <MessageBubble
        variant="incoming"
        style={style}
        maxWidth="96%"
        theme={{ muted: PANEL, foreground: INK }}
      >
        {streaming ? (
          <StreamedTokens
            tokens={WORDS}
            at={WORD_AT}
            local={local}
            total={STREAM_LENGTH}
          />
        ) : (
          <TypingIndicator color={MUTED} size={7} gap={5} />
        )}
      </MessageBubble>
    </BubbleRow>
  );
};

const HookLine: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [6, 20], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const out = interpolate(frame, [58, 70], [1, 0], {
    ...clampOpts,
    easing: Easing.in(Easing.quad),
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1400,
        display: "flex",
        justifyContent: "center",
        opacity: Math.min(p, out),
        transform: `translateX(${interpolate(p, [0, 1], [18, 0])}px)`,
      }}
    >
      <span
        style={{
          padding: "22px 38px",
          borderRadius: 999,
          backgroundColor: INK,
          color: "#fafafa",
          fontSize: 34,
          fontWeight: 600,
          letterSpacing: "-0.02em",
        }}
      >
        {HOOK_TEXT}
      </span>
    </div>
  );
};

// The remocn mark — the R letterform inlined from remocn-new-logo so the
// outro lockup needs no asset fetch.
const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

// The assistant's follow-up: same bubble grammar, same stream, so the
// credit arrives as part of the conversation rather than on top of it.
const CreditMessage: React.FC = () => {
  const frame = useCurrentFrame();
  const style = useMessageBubbleTransition([
    { at: CREDIT_AT_FRAME, state: "visible", duration: 12 },
  ]);
  const local = frame - CREDIT_AT_FRAME - 6;
  return (
    <BubbleRow align="flex-start" top={1030}>
      <MessageBubble
        variant="incoming"
        style={style}
        maxWidth="96%"
        theme={{ muted: PANEL, foreground: INK }}
      >
        <StreamedTokens
          tokens={CREDIT}
          at={CREDIT_AT}
          local={local}
          total={CREDIT_LENGTH}
        />
      </MessageBubble>
    </BubbleRow>
  );
};

// The series sign-off, once the thread has emptied — the only element in
// the film that is not part of the interface.
const OutroLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - RESET_AT, [0, 18], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const fontSize = 92;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1400,
        display: "flex",
        justifyContent: "center",
        opacity: p,
        transform: `translateX(${interpolate(p, [0, 1], [22, 0])}px)`,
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
            <path d={R_PATH} fill={INK} />
          </svg>
        </div>
        <span
          style={{
            lineHeight: 1,
            fontFamily: SANS_STACK,
            fontWeight: 400,
            fontSize,
            letterSpacing: "-0.03em",
            color: INK,
          }}
        >
          emocn
        </span>
      </div>
    </div>
  );
};

export const Rc07ChatStreamDemo: React.FC = () => {
  const frame = useCurrentFrame();
  // The thread empties again for the last beat, so the wrap is one surface
  // meeting itself with only the caption swapped.
  const threadLive = frame < RESET_AT;
  return (
    <AbsoluteFill style={{ backgroundColor: SURFACE }}>
      <Surface>
        {/* Every bubble reads the composition's own frame — their step
            schedules are written in film frames, not beat-local ones. */}
        {threadLive ? (
          <>
            <UserMessage />
            <AssistantMessage />
            <CreditMessage />
          </>
        ) : null}
        <Composer />
      </Surface>
      <Sequence durationInFrames={CREDIT_AT_FRAME} layout="none">
        <HookLine />
      </Sequence>
      <OutroLockup />
    </AbsoluteFill>
  );
};
