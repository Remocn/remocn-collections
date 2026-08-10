import { Easing, interpolate } from "remotion";

import {
  CARD_W,
  COL_CREATED,
  type Rect,
  codeRect,
  dragged,
  emailRect,
  keyRect,
  readRect,
} from "./layout";
import { clampOpts } from "./theme";

// ===========================================================================
// THE FILM, AS A TABLE.
//
// One console, held edge to edge, no cuts until the command. The shape is the
// workflow, performed once, in order:
//
//     select the rectangle  →  write the component  →  the secret is gone
//
// and then twice, because `regions` is an array and the second one is at the
// other end of the frame — which is also how the film shows the thing that
// makes this worth using instead of cropping the shot: everything outside the
// rectangles stays exactly as sharp as it was.
//
// The popover is the film's only voice, and it ALWAYS hangs off the rectangle
// it is talking about — it travels to the second selection rather than sitting
// where the first one was, because a callout pointing somewhere else is just a
// caption. The numbers in the code it types come from `keyRect()` and
// `emailRect()`: the same expressions the console draws the row and the email
// with. That is the component's one real failure mode refused at the source —
// a rect typed by hand against a layout still renders a convincing mosaic
// after the layout moves, which is the worst way for a redaction to fail,
// because it looks exactly like a working one.
//
//   0  open     a key the app has just minted, in full, legible
//   1  select   a rectangle dragged over it, and its numbers
//   2  code     those numbers, typed into the component, and the key going
//   3  second   the card travels to a second secret and covers that too
//   4  trust    it is opaque, and it cannot fail open
//      ——— cut ———
//      install  the count and the command, on a bare stage
//      outro    the house lockup
// ===========================================================================

export const OPEN = 0;
export const SELECT = 90;
export const CODE = 180;
export const SECOND = 320;
export const TRUST = 450;
/** The console runs to here; the install scene cuts in. */
export const CONSOLE_FRAMES = 560;

// --- the two selections, and the two lines of code they become --------------
// The `COVER` frames are not free numbers: each one is where its block of code
// finishes writing, so the secret goes as the last bracket lands rather than
// some while afterwards. Retime the typing and these move with it.
const KEY_DRAG = [98, 120];
const KEY_TYPE = 188;
const KEY_COVER = 254;

const EMAIL_DRAG = [326, 346];
const CARD_MOVE = [330, 348];
const EMAIL_TYPE = 356;
const EMAIL_COVER = 390;

/** ≈ a third of the key's cap height. Coarse enough to leave nothing behind. */
const CELL = 28;
/**
 * The first cover is the one beat the film owes the viewer: the key does not
 * blink out, it coarsens into blocks over ten frames as `cellSize` opens up
 * from 2. Nothing is being animated that the component does not already do —
 * a cell of 2 is the picture, a cell of 28 is the redaction, and watching the
 * distance between them is the clearest statement of what the prop is for.
 * The second region lands at full size: that lesson is already taught.
 */
const CELL_OPEN = 10;

const TYPE_PER_CHAR = 0.62;

const ease = (frame: number, [a, b]: number[]): number =>
  interpolate(frame, [a, b], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });

/** A marquee is visible while it is dragged and for a beat after it locks. */
const marqueeAlpha = (frame: number, [a, b]: number[], hold: number): number =>
  interpolate(frame, [a - 3, a + 2, hold, hold + 20], [0, 1, 1, 0], clampOpts);

// --- where the card hangs ---------------------------------------------------
/**
 * Centred under its rect and clamped into the frame, with the tail put back on
 * the rect's centre line afterwards. Clamping the card without moving the tail
 * is how a callout ends up pointing at nothing, which is exactly the failure
 * this film is about.
 */
type Placement = { x: number; y: number; tailX: number };

const place = (anchor: Rect): Placement => {
  const centre = anchor.x + anchor.width / 2;
  // The right stop is a column edge, not the frame edge. Landing the card on a
  // column boundary means it covers whole values of the rows beneath it rather
  // than clipping them mid-word — an overlay reads as an overlay, a half-word
  // reads as broken chrome.
  const x = Math.round(
    Math.min(Math.max(centre - CARD_W / 2, 44), COL_CREATED - 12),
  );
  return { x, y: anchor.y + anchor.height + 16, tailX: Math.round(centre - x) };
};

const lerpPlace = (a: Placement, b: Placement, t: number): Placement => ({
  x: Math.round(a.x + (b.x - a.x) * t),
  y: Math.round(a.y + (b.y - a.y) * t),
  tailX: Math.round(a.tailX + (b.tailX - a.tailX) * t),
});

// --- the code the popover writes --------------------------------------------
// Assembled from the same rect functions the shader is handed, so the film
// cannot print one rectangle and cover another.
const codeFor = (rects: Rect[]): string[] => [
  "<PixelateRegion",
  "  regions={[",
  ...rects.map((r) => `    ${codeRect(r)},`),
  "  ]}",
  `  cellSize={${CELL}}`,
  ">",
];

const typedChars = (frame: number, at: number): number =>
  Math.max(0, Math.floor((frame - at) / TYPE_PER_CHAR));

/** Chars revealed per line, walking the block from the top. */
const writeAll = (lines: string[], chars: number): number[] => {
  let left = chars;
  return lines.map((line) => {
    const n = Math.max(0, Math.min(line.length, left));
    left -= line.length + 1; //  the newline costs a beat too
    return n;
  });
};

/** Every line complete except one, which is being inserted between them. */
const writeInto = (lines: string[], at: number, chars: number): number[] =>
  lines.map((line, i) =>
    i === at ? Math.max(0, Math.min(line.length, chars)) : line.length,
  );

/** The line and column the caret stands on, or null once the block is done. */
const caretAt = (lines: string[], shown: number[]): [number, number] | null => {
  for (let i = 0; i < lines.length; i++) {
    if (shown[i] < lines[i].length) return [i, shown[i]];
  }
  return null;
};

export type Card = {
  /** Entrance 0..1. Fades and travels on x — never on y, under type. */
  enter: number;
  x: number;
  y: number;
  /** Card-relative x of the tail, or null when there is no rect to point at. */
  tailX: number | null;
  title?: string;
  readout?: string;
  code?: string[];
  /** Characters revealed per line of `code`. Unwritten ones still take space. */
  shown?: number[];
  caret?: [number, number] | null;
  note?: string;
  sub?: string;
};

export type FilmState = {
  regions: Rect[];
  cellSize: number;
  marquees: { rect: Rect; alpha: number }[];
  card: Card;
};

export const filmState = (frame: number): FilmState => {
  const key = keyRect();
  const email = emailRect();
  const atKey = place(key);
  const atEmail = place(email);

  const keyMarquee = {
    rect: dragged(key, ease(frame, KEY_DRAG)),
    alpha: marqueeAlpha(frame, KEY_DRAG, KEY_COVER + 8),
  };
  const emailMarquee = {
    rect: dragged(email, ease(frame, EMAIL_DRAG)),
    alpha: marqueeAlpha(frame, EMAIL_DRAG, EMAIL_COVER + 8),
  };

  // 0 — the problem, stated once, next to the thing it is about.
  if (frame < SELECT) {
    return {
      regions: [],
      cellSize: CELL,
      marquees: [],
      card: {
        ...atKey,
        enter: ease(frame, [30, 42]),
        title: "This key is in every frame of the file.",
        sub: "Not a screenshot you can edit later.",
      },
    };
  }

  // 1 — the selection. The rectangle gets a body before it gets a name.
  if (frame < CODE) {
    return {
      regions: [],
      cellSize: CELL,
      marquees: [keyMarquee],
      card: {
        ...atKey,
        enter: ease(frame, [SELECT + 4, SELECT + 16]),
        title: "Select what must not ship.",
        readout: readRect(key),
      },
    };
  }

  // 2 — the same numbers, written into the component, and the key going as the
  //     last bracket lands. The cover is the code finishing, not a cut.
  if (frame < SECOND) {
    const code = codeFor([key]);
    const shown = writeAll(code, typedChars(frame, KEY_TYPE));
    return {
      regions: frame >= KEY_COVER ? [key] : [],
      cellSize: interpolate(
        frame,
        [KEY_COVER, KEY_COVER + CELL_OPEN],
        [2, CELL],
        { ...clampOpts, easing: Easing.inOut(Easing.cubic) },
      ),
      marquees: [keyMarquee],
      card: {
        ...atKey,
        enter: ease(frame, [CODE + 2, CODE + 12]),
        code,
        shown,
        caret: caretAt(code, shown),
        note: frame >= KEY_COVER + 16 ? "Gone. Opaque, in every frame." : undefined,
      },
    };
  }

  // 3 — a second secret, at the other end of the frame. The card goes to it:
  //     a callout that stays where the last rectangle was is a caption.
  if (frame < TRUST) {
    // The block does not re-write itself — the closing brackets and `cellSize`
    // were already on screen, so the second region is INSERTED between them and
    // everything below it moves down a line. That is what editing code looks
    // like, and it is the only moment in the film where the card grows.
    //
    // The room is made at the frame the caret arrives, not at the top of the
    // beat: reserving the line early leaves a hole in the middle of the block
    // for a second while nothing types into it, which reads as a bug rather
    // than as an edit in progress.
    const opened = frame >= EMAIL_DRAG[1];
    const code = codeFor(opened ? [key, email] : [key]);
    const shown = opened
      ? writeInto(code, 3, typedChars(frame, EMAIL_TYPE))
      : code.map((line) => line.length);
    return {
      regions: frame >= EMAIL_COVER ? [key, email] : [key],
      cellSize: CELL,
      marquees: [emailMarquee],
      card: {
        ...lerpPlace(atKey, atEmail, ease(frame, CARD_MOVE)),
        enter: 1,
        code,
        shown,
        caret: caretAt(code, shown),
        note: frame >= EMAIL_COVER + 12 ? "Only what you selected." : undefined,
      },
    };
  }

  // 4 — the part that is not a look. Inside a region the output is opaque at
  //     full alpha on every path, and a region it cannot cover is an error
  //     rather than a rect it quietly drops.
  const code = codeFor([key, email]);
  return {
    regions: [key, email],
    cellSize: CELL,
    marquees: [],
    card: {
      ...atEmail,
      enter: 1,
      code,
      shown: code.map((line) => line.length),
      caret: null,
      note: "It cannot fail open.",
      sub: "No shader? A plain opaque block. Too many regions? It throws.",
    },
  };
};
