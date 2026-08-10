import { MONO } from "./fonts";

// ===========================================================================
// THE GEOMETRY OF THE ONE SURFACE.
//
// Every number the console draws with lives here, and so does every rectangle
// the film covers with. That is not tidiness — it is the component's single
// real failure mode, avoided by construction.
//
// `pixelate-region` takes a rect in composition coordinates. A rect typed by
// hand against a layout is a rect that silently stops covering the thing it
// was drawn for the moment the layout moves, and unlike every other visual
// bug this one still LOOKS right: a convincing mosaic, sitting next to a
// legible key. It has already happened once in this repo.
//
// So the row's y and the rect's y are the same expression, evaluated twice.
// ===========================================================================

export const W = 1920;
export const H = 1080;

// --- app chrome -------------------------------------------------------------
export const TOPBAR_H = 66;
export const RAIL_W = 258;
export const PAD = 44;
export const MAIN_X = RAIL_W;

// --- the key table ----------------------------------------------------------
export const CONTENT_TOP = TOPBAR_H + 34;
export const TITLE_H = 56;
export const TABLE_TOP = CONTENT_TOP + TITLE_H + 40; //  196
export const HEAD_H = 44;
export const ROW_H = 74;
export const ROWS_TOP = TABLE_TOP + HEAD_H; //           240

/** Absolute y of a table row's top edge. */
export const rowY = (index: number): number => ROWS_TOP + index * ROW_H;

// Column origins, absolute. The key column is the only one the film covers,
// but they all hang off the same left edge, so the table cannot drift out from
// under the rect by a column being nudged.
export const COL_NAME = MAIN_X + PAD; //                 302
export const COL_KEY = COL_NAME + 300; //                602
export const COL_CREATED = COL_KEY + 600; //            1202
export const COL_USED = COL_CREATED + 190; //           1392
export const COL_STATUS = COL_USED + 200; //            1592

export const KEY_SIZE = 26;

/** The row holding the key the app is showing in full. Index into the table. */
export const LIVE_ROW = 1;

// --- the requests log -------------------------------------------------------
export const LOG_TOP = ROWS_TOP + 4 * ROW_H + 40; //     576
export const LOG_HEAD_H = 40;
export const LOG_ROW_H = 40;
export const LOG_ROWS = 8;
/** Frames between log rows. A step function — logs jump, they do not glide. */
export const LOG_EVERY = 11;

// --- the account, top right --------------------------------------------------
export const EMAIL = "ops@acme.io";
export const EMAIL_SIZE = 20;
export const EMAIL_RIGHT = W - 100;
export const EMAIL_MID = TOPBAR_H / 2;
export const AVATAR_SIZE = 36;
export const AVATAR_LEFT = W - 84;
export const AVATAR_RIGHT = AVATAR_LEFT + AVATAR_SIZE;

// ---------------------------------------------------------------------------

/**
 * Canvas-measured advance for a mono string, with the 0.6em nominal advance as
 * the fallback before the face has loaded. Measured rather than assumed: a rect
 * sized off a guessed advance is a rect that ends before the string does.
 */
export const measureMono = (text: string, size: number): number => {
  const fallback = text.length * size * 0.6;
  if (typeof document === "undefined") return fallback;
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return fallback;
  ctx.font = `400 ${size}px ${MONO}`;
  const w = ctx.measureText(text).width;
  return w > 0 ? w : fallback;
};

export type Rect = { x: number; y: number; width: number; height: number };

const round = (r: Rect): Rect => ({
  x: Math.round(r.x),
  y: Math.round(r.y),
  width: Math.round(r.width),
  height: Math.round(r.height),
});

/** The API key that is on screen in full, because the app has just minted it. */
export const SECRET = "sk_live_4f9a2c7e1b8d3a6f0e5c";

/**
 * The box the visible key actually occupies. Same `rowY` the table draws the
 * row with, and the width measured off the same string it prints — so the rect
 * in the code the film types is not a number somebody read off a screenshot.
 */
export const keyRect = (padX = 15, padY = 9): Rect =>
  round({
    x: COL_KEY - padX,
    y: rowY(LIVE_ROW) + padY,
    width: measureMono(SECRET, KEY_SIZE) + padX * 2,
    height: ROW_H - padY * 2,
  });

/**
 * The account, top right: the email AND the avatar beside it, as one box.
 *
 * Not two regions and not just the address — a face is as identifying as the
 * mail it is next to, and covering one of the pair while leaving the other
 * sharp is a redaction that has decided the wrong half was the secret. The box
 * runs from the head of the address to the far edge of the avatar and is
 * centred on the bar, so it reads as covering the account rather than as a
 * mosaic that happened to land near it.
 */
export const emailRect = (padX = 14, padY = 8): Rect => {
  const left = EMAIL_RIGHT - measureMono(EMAIL, EMAIL_SIZE) - padX;
  return round({
    x: left,
    y: EMAIL_MID - AVATAR_SIZE / 2 - padY,
    width: AVATAR_RIGHT + padX - left,
    height: AVATAR_SIZE + padY * 2,
  });
};

/** A rect narrowed to `p` of its width, anchored left — a marquee being dragged. */
export const dragged = (rect: Rect, p: number): Rect => ({
  ...rect,
  width: Math.max(1, Math.round(rect.width * p)),
});

/** `x 587 · y 323 · 467 × 56` — the rect as the selection readout prints it. */
export const readRect = (r: Rect): string =>
  `x ${r.x} · y ${r.y} · ${r.width} × ${r.height}`;

/** `{ x: 587, y: 323, width: 467, height: 56 }` — the rect as the code takes it. */
export const codeRect = (r: Rect): string =>
  `{ x: ${r.x}, y: ${r.y}, width: ${r.width}, height: ${r.height} }`;

// --- the popover ------------------------------------------------------------
// A popover overlays content — that is what it is for — but WHERE its edges
// land is not arbitrary. This width is chosen so that BOTH the positions the
// card ever takes come to rest on real edges of the layout:
//
//   under the key    x 478 → right edge 1164, clear of the `Created` column
//   under the email  x 1190 (the clamp) → right edge 1876, the table's own
//                    right edge, so the `Create key` button is covered whole
//
// Anything between those two lands mid-word, and a half-word under a card
// reads as broken chrome rather than as something sitting on top.
export const CARD_W = W - PAD - (COL_CREATED - 12); //  686
