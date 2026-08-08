import React from "react";
import { Easing, interpolate, spring } from "remotion";

import { BEATS, FPS } from "../beats";
import { ActivityLine, PermissionCard } from "../chrome";
import { clampOpts } from "../theme";
import { enterStyle } from "./send";

/**
 * Scene 4 — Approve (f150-200).
 *
 * The honest beat. `bun add` cannot run itself, so the row sits amber and the
 * approval card rises with its four verbatim choices. This is the only moment
 * the film shows the tool waiting on a person, and it is kept because it is
 * true.
 *
 * The film never simulates a click — it simulates a choice having been made.
 */

export const BASH_COMMAND = "bun add @remotion/shapes";

const CARD_IN = 6;
const HIGHLIGHT_AT = 22;
const CHOSEN_AT = 30;
const CARD_OUT = 38;
const CARD_GONE = 45;
/** The dot flips only once the card is off screen. */
const APPROVED_AT = 44;

export const BashRow: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame < BEATS.approve) return null;
  const style = enterStyle(frame, BEATS.approve, 14, 7);
  return (
    <div style={{ transform: style.transform }}>
      <ActivityLine
        name="Bash"
        opacity={style.opacity as number}
        state={frame >= BEATS.approve + APPROVED_AT ? "done" : "running"}
        target={BASH_COMMAND}
        y={0}
      />
    </div>
  );
};

/**
 * The card is the one element in the film that travels on Y — it is a card,
 * not type, so baseline snapping does not apply.
 *
 * Its exit is shorter than its entrance and accelerating where the entrance
 * settled. An exit is never an entrance reversed.
 */
export const Approval: React.FC<{ frame: number }> = ({ frame }) => {
  const local = frame - BEATS.approve;
  if (local < CARD_IN || local >= CARD_GONE) return null;

  const rise = spring({
    config: { damping: 30, mass: 1, overshootClamping: true, stiffness: 320 },
    fps: FPS,
    frame: local - CARD_IN,
  });

  const leaving = interpolate(local, [CARD_OUT, CARD_GONE], [0, 1], {
    ...clampOpts,
    easing: Easing.in(Easing.poly(5)),
  });

  const y = interpolate(rise, [0, 1], [22, 0]) + leaving * 26;
  const opacity =
    interpolate(local, [CARD_IN, CARD_IN + 8], [0, 1], clampOpts) *
    (1 - leaving);

  return (
    <div style={{ transform: `translateY(${y}px)` }}>
      <PermissionCard
        chosen={local >= CHOSEN_AT}
        command={BASH_COMMAND}
        highlight={local >= HIGHLIGHT_AT ? 0 : -1}
        opacity={opacity}
        scale={1}
      />
    </div>
  );
};
