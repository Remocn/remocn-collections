import React from "react";

import { BEATS } from "../beats";
import { Composer } from "../chrome";

/**
 * Scene 1 — Typing (f0-48).
 *
 * The cold open, mid-action. Frame 0 is never still and never a title: the
 * brief is already two thirds typed and the caret is travelling when the
 * viewer arrives. Empty frames at frame 0 are the most expensive mistake a
 * short cut can make.
 *
 * The one authored string in the whole film. Everything else on screen is
 * lifted verbatim from the shipping app.
 */
export const BRIEF = "A vertical promo for remocn studio";

/** How much of the brief is already down at frame 0. */
const HEAD_START = 22;
/** The caret goes solid this many frames before the send — it never blinks
 *  into the dive, and it never idles on an empty field. */
const SOLID_BEFORE_SEND = 12;

const TYPE_END = BEATS.send - SOLID_BEFORE_SEND; // f36

export type ComposerState = {
  typed: string;
  caret: boolean;
  sending: boolean;
};

/**
 * The composer's state at any absolute frame.
 *
 * The remaining characters land between f0 and f36 — about 9 characters a
 * second, which is a person typing rather than a machine printing. The full
 * string's width is reserved by the textarea's own line box, so nothing
 * re-centres mid-write.
 */
export const composerAt = (frame: number): ComposerState => {
  if (frame >= BEATS.send) {
    return { caret: false, sending: false, typed: "" };
  }

  const progress = Math.min(Math.max(frame / TYPE_END, 0), 1);
  const chars = Math.round(
    HEAD_START + (BRIEF.length - HEAD_START) * progress,
  );

  const done = chars >= BRIEF.length;
  // Blinks on a 16-frame cycle while typing, then holds solid once the string
  // is complete and the send is coming.
  const caret = done ? true : Math.floor(frame / 8) % 2 === 0;

  return { caret, sending: false, typed: BRIEF.slice(0, chars) };
};

/**
 * `caretFrame` exists for the terminator at the bottom of the recursion, which
 * is pinned to frame 0 so the wrap stays a match cut. Pinned means frozen, and
 * a frozen picture fills the whole back half of the film — so the caret keeps
 * its own clock and goes on blinking. It is the one thing still alive down
 * there, and a caret blinking in an idle preview is what the app really does.
 */
export const TypingComposer: React.FC<{
  frame: number;
  caretFrame?: number;
}> = ({ caretFrame, frame }) => {
  const state = composerAt(frame);
  const caret =
    caretFrame === undefined
      ? state.caret
      : Math.floor(caretFrame / 8) % 2 === 0;
  return <Composer {...state} caret={caret} />;
};
