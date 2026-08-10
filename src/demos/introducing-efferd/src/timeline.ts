/**
 * The beat map. `video/script.md` is prose; this is the source of truth.
 *
 * Starts are derived, never typed by hand: each beat begins OVERLAP frames
 * before its predecessor's life runs out, which is the whole point of the film.
 * Change a `life` and everything downstream moves with it.
 */

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

/** Frames two neighbouring beats are both on screen and both moving. */
export const OVERLAP = 6;

export type BeatId =
  | "mark"
  | "auth"
  | "headlineBreak"
  | "features"
  | "bannerBreak"
  | "dashboard"
  | "oneLinerBreak"
  | "pricing"
  | "markSwap"
  | "integrations"
  | "claimsBreak"
  | "testimonial"
  | "questionBreak"
  | "catalog"
  | "quoteBreak"
  | "install"
  | "lockup";

/**
 * Seven breaks, and **no two slabs are ever adjacent**.
 *
 * That is the whole rule. Eight cards arriving the same way in a row reads as a
 * list however good each one is — the wrapper keeps changing and nothing else
 * does, which is the failure already on record against three earlier films
 * here. A break is not a card: no slab, no border, type straight on the ground,
 * so after three seconds of framed UI the absence of the frame is the event.
 *
 * Every break is a different SHAPE, because seven identical statement cards
 * would just be a second kind of list:
 *
 *   headline    — the pitch, 92 px, two-tone
 *   banner      — 40 px next to 104 px on one baseline
 *   oneLiner    — one line alone; the sparsest frame in the film
 *   markSwap    — no words at all
 *   claims      — five short lines stacked with rules
 *   question    — a question, then its answer: two beats inside one break
 *   quote       — attribution first, quote second, frameless
 *
 * All the copy is efferd's own, from the homepage, the wall of love and the
 * FAQ. Nothing here was written for the film.
 */
const LIVES: { id: BeatId; life: number }[] = [
  // 44: the assembly settles by ~18, the crouch starts at 24 and the mark is
  // fully off the top by frame 46 — 1.53 s. At 90 it stood perfectly still for
  // a second and a half and only cleared at 3.07 s.
  { id: "mark", life: 44 },
  { id: "auth", life: 90 },
  { id: "headlineBreak", life: 58 },
  { id: "features", life: 90 },
  { id: "bannerBreak", life: 48 },
  { id: "dashboard", life: 108 },
  { id: "oneLinerBreak", life: 54 },
  { id: "pricing", life: 90 },
  // 78: the whip costs 16 frames before the swap can even start.
  { id: "markSwap", life: 78 },
  { id: "integrations", life: 78 },
  { id: "claimsBreak", life: 58 },
  { id: "testimonial", life: 90 },
  { id: "questionBreak", life: 60 },
  { id: "catalog", life: 90 },
  { id: "quoteBreak", life: 58 },
  { id: "install", life: 108 },
  { id: "lockup", life: 96 },
];

export type Beat = { id: BeatId; start: number; life: number };

export const BEATS: Beat[] = (() => {
  let cursor = 0;
  return LIVES.map(({ id, life }) => {
    const beat = { id, life, start: cursor };
    cursor += life - OVERLAP;
    return beat;
  });
})();

export const beat = (id: BeatId): Beat => {
  const found = BEATS.find((b) => b.id === id);
  if (!found) {
    throw new Error(`unknown beat: ${id}`);
  }
  return found;
};

/** The last beat is the lockup and it does not launch, so it runs to the end. */
export const DURATION = (() => {
  const last = BEATS[BEATS.length - 1];
  return last.start + last.life;
})();

/**
 * The card every tile morphs into. One size for all of them: a conveyor whose
 * slabs are different sizes reads as a slideshow of different things, and the
 * point here is that they are all the same kind of object.
 */
export const CARD_W = 1400;
export const CARD_H = 760;
export const CARD_R = 10.4;

/** The chip the card grows out of. */
export const CHIP_W = 132;
export const CHIP_H = 132;
export const CHIP_R = 28;
