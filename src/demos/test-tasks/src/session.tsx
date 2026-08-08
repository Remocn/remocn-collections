import React from "react";

import { BEATS } from "./beats";
import {
  AppWindow,
  CHAT_W,
  Pane,
  PaneDivider,
  PaneHeader,
  PreviewPane,
  ProjectsPane,
} from "./chrome";
import { Approval, BashRow } from "./scenes/approve";
import { previewAt } from "./scenes/compile";
import { ActionCascade, AssistantReply, Thinking } from "./scenes/plan";
import { EmptyState, SentBrief } from "./scenes/send";
import { TypingComposer } from "./scenes/typing";

/**
 * One remocn studio session, drawn at 1:1 — 1160x628, exactly the size the app
 * ships. The window is NEVER re-stacked into a column for the vertical frame;
 * that would draw an app that does not exist. The film crops instead, which is
 * what a screen recording of a desktop app looks like on a phone.
 *
 * This is the single component the whole recursion turns on: the outer film
 * renders it through the camera, and the preview pane renders the same
 * component again at 288/1080. Both run on one clock, so the crossover at f370
 * resolves to the same inner frame on each side.
 */

/**
 * The chat thread.
 *
 * Top-anchored with every item in a fixed slot — nothing scrolls, because
 * nothing overflows. A bottom-pinned column would shove the whole transcript
 * up by a row's height each time one arrives, and that push is a layout jump
 * no easing can hide.
 */
const ChatPane: React.FC<{ frame: number; caretFrame?: number }> = ({
  caretFrame,
  frame,
}) => (
  <Pane width={CHAT_W}>
    <PaneHeader title="A vertical promo" />
    <div
      style={{
        display: "flex",
        flex: 1,
        flexDirection: "column",
        minHeight: 0,
        position: "relative",
      }}
    >
      {frame < BEATS.send + 6 ? (
        <div
          style={{
            alignItems: "center",
            display: "flex",
            flex: 1,
            justifyContent: "center",
          }}
        >
          <EmptyState frame={frame} />
        </div>
      ) : null}

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
          padding: "14px 16px 0",
        }}
      >
        <SentBrief frame={frame} />
        <Thinking frame={frame} />
        <AssistantReply frame={frame} />
        <ActionCascade frame={frame} />
        <BashRow frame={frame} />

        {/* The card follows the row it is asking about, in normal flow. An
            absolutely-pinned card covered the amber Bash row and most of the
            diff — the viewer never saw the thing being approved. Nothing in
            this transcript overflows, so there is no reason to pin it. */}
        <Approval frame={frame} />
      </div>
    </div>

    <TypingComposer caretFrame={caretFrame} frame={frame} />
  </Pane>
);

export const Session: React.FC<{
  frame: number;
  /** What the preview pane plays once it is live — supplied by film.tsx so
   *  the recursion is wired in one place and this file has no cycle. */
  preview?: React.ReactNode;
  /** Keeps the caret alive on the frame-0 terminator. See scenes/typing. */
  caretFrame?: number;
}> = ({ caretFrame, frame, preview }) => {
  const { percent, phase } = previewAt(frame);

  return (
    <AppWindow project="remocn-launch">
      <ProjectsPane activeSession="A vertical promo" />
      <PaneDivider />
      <ChatPane caretFrame={caretFrame} frame={frame} />
      <PaneDivider />
      <PreviewPane percent={percent} phase={phase}>
        {preview}
      </PreviewPane>
    </AppWindow>
  );
};

/** The pane header the sidecar would carry — kept for parity with the app. */
export const SidecarHeader: React.FC = () => <PaneHeader title="Sidecar" />;
