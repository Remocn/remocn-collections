import React from "react";
import { interpolate } from "remotion";

import { BEATS } from "../beats";
import { ActivityLine, AssistantText, ThinkingMarker } from "../chrome";
import type { DiffLine } from "../chrome";
import { clampOpts } from "../theme";
import { enterStyle } from "./send";

/**
 * Scene 3 — Plan (f78-150).
 *
 * The film's main rhythm: the assistant answers, then the action cascade runs
 * in the product's real grammar — raw tool name, target resolved from the tool
 * input, state dot. There is no friendly-label mapping in the app and there is
 * none here.
 *
 * The paths are THIS project's actual files. That is what makes the ending
 * honest: the session on screen is building the film you are watching, so the
 * dive is a reveal rather than a zoom.
 */

const ASSISTANT_LINE =
  "I'll set up a vertical composition and build the scenes.";

/**
 * Rows enter with COMPRESSING gaps — 10, 9, 8, 7 frames. Stagger direction
 * carries meaning: compressing gaps read as arrival, growing gaps read as
 * failure or exit.
 */
const ROWS: { name: string; target: string; at: number }[] = [
  { at: 10, name: "Read", target: "package.json" },
  { at: 20, name: "Write", target: "src/scenes/hook.tsx" },
  { at: 29, name: "Write", target: "src/scenes/lockup.tsx" },
  { at: 37, name: "Edit", target: "src/Main.tsx" },
];

/** The diff the Edit row opens into — the real shape of this project's Main. */
const MAIN_DIFF: DiffLine[] = [
  { mark: " ", text: "  <Series>" },
  { mark: "-", text: "    <Series.Sequence durationInFrames={70}>" },
  { mark: "-", text: "      <TitleCard title=\"Test Tasks\" />" },
  { mark: "+", text: "    <Series.Sequence durationInFrames={48}>" },
  { mark: "+", text: "      <Hook />" },
];

const DIFF_OPENS_AT = 44;
/** One row at a time — 5 frames apart. */
const DIFF_ROW_STEP = 5;

/** A dot flips amber -> emerald over 4 frames. No scale, no pulse, no ring. */
const stateAt = (frame: number, doneAt: number) =>
  frame >= doneAt ? ("done" as const) : ("running" as const);

export const Thinking: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame < BEATS.send + 8) return null;
  const opacity = interpolate(
    frame,
    [BEATS.send + 8, BEATS.send + 16, BEATS.plan + 6, BEATS.plan + 12],
    [0, 1, 1, 0],
    clampOpts,
  );
  if (opacity <= 0) return null;
  return <ThinkingMarker frame={frame} opacity={opacity} />;
};

export const AssistantReply: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame < BEATS.plan) return null;
  const style = enterStyle(frame, BEATS.plan, 14, 8);
  return (
    <div style={{ transform: style.transform }}>
      <AssistantText opacity={style.opacity as number} text={ASSISTANT_LINE} />
    </div>
  );
};

export const ActionCascade: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
    {ROWS.map((row, i) => {
      const at = BEATS.plan + row.at;
      if (frame < at) return null;

      const isEdit = i === ROWS.length - 1;
      const style = enterStyle(frame, at, 14, 7);
      // The disclosure closes again as the Bash row arrives — the app
      // collapses a finished edit, and left open the diff pushed the composer
      // out of the pane for the whole approval beat, which reads as the app
      // losing its input. Two events on the same frame read as one event.
      const open =
        isEdit &&
        frame >= BEATS.plan + DIFF_OPENS_AT &&
        frame < BEATS.approve;
      const revealed = open
        ? Math.min(
            Math.floor(
              (frame - (BEATS.plan + DIFF_OPENS_AT)) / DIFF_ROW_STEP,
            ) + 1,
            MAIN_DIFF.length,
          )
        : 0;

      return (
        <div key={row.target} style={{ transform: style.transform }}>
          <ActivityLine
            diff={isEdit ? MAIN_DIFF : undefined}
            name={row.name}
            open={open}
            opacity={style.opacity as number}
            revealed={revealed}
            state={stateAt(frame, at + 8)}
            target={row.target}
            y={0}
          />
        </div>
      );
    })}
  </div>
);
