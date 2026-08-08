import React from "react";
import { interpolate, spring } from "remotion";

import { BEATS, FPS } from "../beats";
import { UserBubble } from "../chrome";
import { HEADING, INK, MUTED, SANS, clampOpts } from "../theme";
import { BRIEF } from "./typing";

/**
 * Scene 2 — Send (f48-78).
 *
 * The brief leaves the composer and lands as a bubble; the empty state is
 * REPLACED rather than dissolved. Its 6-frame ramp out runs while the bubble
 * is already travelling in — two events overlapping read as one event, which
 * is what a chat pane actually does.
 */

/** The app's own chat-pane empty state, verbatim. */
const EMPTY_TITLE = "What should we make?";
const EMPTY_BODY =
  "Describe the video you want and Claude builds it as real Remotion components in your project.";

/** House entrance for anything in the thread: X only, overshoot clamped. */
export const enterSpring = (frame: number, at: number) =>
  spring({
    config: { damping: 30, mass: 1, overshootClamping: true, stiffness: 320 },
    fps: FPS,
    frame: frame - at,
  });

/**
 * Text entrances travel on X, never Y — browsers snap glyph baselines to whole
 * device pixels while horizontal advances keep sub-pixel precision, so the
 * identical curve that ticks on Y is smooth on X.
 *
 * Transform and opacity never share a length: the travel lands early, the fade
 * keeps the tail.
 */
export const enterStyle = (
  frame: number,
  at: number,
  travel = 18,
  fade = 9,
): React.CSSProperties => ({
  opacity: interpolate(frame, [at, at + fade], [0, 1], clampOpts),
  transform: `translateX(${interpolate(enterSpring(frame, at), [0, 1], [travel, 0])}px)`,
});

export const EmptyState: React.FC<{ frame: number }> = ({ frame }) => {
  const opacity = interpolate(
    frame,
    [BEATS.send, BEATS.send + 6],
    [1, 0],
    clampOpts,
  );
  if (opacity <= 0) return null;

  return (
    <div
      style={{
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        opacity,
        padding: "0 44px",
        textAlign: "center",
      }}
    >
      <div
        style={{ color: INK, fontFamily: HEADING, fontSize: 17, fontWeight: 600 }}
      >
        {EMPTY_TITLE}
      </div>
      <div
        style={{ color: MUTED, fontFamily: SANS, fontSize: 12.5, lineHeight: 1.6 }}
      >
        {EMPTY_BODY}
      </div>
    </div>
  );
};

export const SentBrief: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame < BEATS.send) return null;
  const style = enterStyle(frame, BEATS.send);
  return (
    <div style={{ transform: style.transform }}>
      <UserBubble opacity={style.opacity as number} text={BRIEF} />
    </div>
  );
};
