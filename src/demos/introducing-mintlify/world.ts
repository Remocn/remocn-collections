/**
 * ===========================================================================
 * The world — one field, one clock, five beats
 * ===========================================================================
 *
 * There is no scene graph in this film. There is a canvas that is always on,
 * and this file is the only thing that decides what it looks like at frame n.
 *
 * Writing the field's state as ONE function of absolute frame — rather than
 * letting each act configure it — is what makes the cut seamless. If five acts
 * each set their own amplitude, every act boundary is a discontinuity in a
 * quantity the eye is watching, and the film reads as five scenes no matter how
 * carefully the content is dissolved across the joint.
 *
 * ---------------------------------------------------------------------------
 * The second cut
 * ---------------------------------------------------------------------------
 *
 * The first pass had seven beats and was rejected, correctly, for being a
 * slideshow. Not because anything slid — nothing did — but because the
 * TYPOGRAPHY was slide typography: eyebrow over headline over subtitle, three
 * levels of text stacked in the middle of the frame, three times running. A
 * scene whose content is a caption is a slide whatever the background does.
 *
 * Two beats also failed to say anything. A documentation page that just sat
 * there was a screenshot, not a demonstration. Six empty bordered rectangles
 * with feature names in them was a bulleted list drawn in CSS — it carried no
 * information, which is exactly what a list of feature names is.
 *
 * So this cut has one text level per beat, and its middle is a DEMONSTRATION
 * rather than a mockup.
 *
 * ---------------------------------------------------------------------------
 * The third cut
 * ---------------------------------------------------------------------------
 *
 * The second pass replaced the bento with a documentation page being written by
 * agent heads, and cut the proof block down to a single figure. Both were
 * wrong in the same direction — under-served rather than over-stated.
 *
 * · Their cards are NOT empty. Each runs a Rive animation, and those animations
 *   are the product: an "Ask AI anything…" field with the ribbons flowing
 *   through it, knowledge checking itself off, provider marks being fed by the
 *   field, a document with agent cursors on it. Drawing the card chrome and
 *   none of its content was the original error; replacing the cards with a page
 *   of prose was a different way of still not showing the product. The features
 *   beat now plays those four interactions at full size.
 *
 * · Three figures side by side is not three captions. It is one claim with
 *   three axes — reach, agents, reliability — and showing one of them threw the
 *   claim away rather than tightening it. The proof block is back, in their own
 *   three-column layout.
 */

import { at, sinInOut, win } from "./motion";
import { type RibbonSettings } from "./ribbon";
import { H, W } from "./theme";

// ---------------------------------------------------------------------------
// The beat map
// ---------------------------------------------------------------------------

const D = {
  /** The field writes itself on. One line of type, and nothing else. */
  ignite: 172,
  /** Their rotating token, alone in the frame. One sentence. */
  cycle: 136,
  /** THE MORPH, then their four card interactions, played rather than named. */
  features: 566,
  /** Their three-column proof block, in their own layout. */
  stats: 148,
  /** The field returns to exactly its opening state; the mark draws itself. */
  lockup: 168,
} as const;

const start = (k: keyof typeof D) => {
  const order = Object.keys(D) as (keyof typeof D)[];
  let s = 0;
  for (const o of order) {
    if (o === k) return s;
    s += D[o];
  }
  return s;
};

export const BEAT = {
  ignite: start("ignite"),
  cycle: start("cycle"),
  features: start("features"),
  stats: start("stats"),
  lockup: start("lockup"),
} as const;

export const LEN = D;

export const TOTAL = D.ignite + D.cycle + D.features + D.stats + D.lockup;

// ---------------------------------------------------------------------------
// The field's state at frame n
// ---------------------------------------------------------------------------

/**
 * The flatten, as one number.
 *
 * 0 = mintlify.com's hero exactly as they ship it. 1 = twenty-four straight
 * rules. It goes up once, holds across the writing and the reading — two beats
 * on one held value, which is why they do not read as separate places — and
 * comes back down under the lockup.
 */
export const flatten = (frame: number) => {
  // 0.78, not 1. Mintlify's own feature cards show the ribbons flowing through
  // the interactions — bending into the "Ask AI" field, feeding the provider
  // sockets — which needs gentle waves, not flat rules. Flat was right when
  // this beat was a ruled documentation page; it is wrong now that the beat is
  // four things plumbed into the field.
  const up = sinInOut(win(frame, BEAT.features + 4, BEAT.features + 74)) * 0.78;
  // The field opens back out UNDER THE LOCKUP, not under the stats. Letting it
  // return to full amplitude beneath three figures put a swinging wave through
  // the middle of the numbers; at 0.7 the lines stay near-horizontal behind
  // them and the proof block reads the way their own block does.
  const down = sinInOut(win(frame, BEAT.stats + 60, BEAT.lockup + 40)) * 0.78;
  return up - down;
};

/**
 * How much ink is on screen, 0..1 — the field's contrast is the inverse of it.
 *
 * A curve rather than a per-act constant, for the same reason the amplitude is:
 * a step change in the brightness of twenty-four lines is as visible as a cut
 * even when nothing has moved.
 *
 * The two dips are deliberate holes. For the first eighty frames there is no
 * type at all, and during the morph there is none again — those are the two
 * moments where the field is the only thing happening, and both are held at
 * full contrast so they can actually be seen.
 */
const inkLoad = (frame: number) => {
  const heroIn = sinInOut(win(frame, 66, 104));
  const morphGap =
    sinInOut(win(frame, BEAT.features - 22, BEAT.features + 10)) * 0.88;
  const shotsIn =
    sinInOut(win(frame, BEAT.features + 62, BEAT.features + 94)) * 0.88;
  const close = sinInOut(win(frame, BEAT.lockup - 60, BEAT.lockup + 30)) * 0.6;
  return Math.max(0, heroIn - morphGap + shotsIn - close);
};

export const fieldAt = (frame: number): Partial<RibbonSettings> => {
  const f = flatten(frame);
  const ink = inkLoad(frame);

  // Spacing has to grow as amplitude falls or the flat state is a 118px-tall
  // smear of twenty-four lines rather than a page. 42 puts the rules 43.8px
  // apart, which is a body leading at this canvas size.
  const spacing = at(f, 4.9, 42);
  const amplitude = at(f, 163, 0);

  // The stroke thickens very slightly on the way to flat: a 1px hairline that
  // was legible as part of a dense weave disappears once the lines are 44px
  // apart and there is nothing beside them.
  const strokeWidth = at(f, 1.4, 1.25);

  // 0.42 is the floor: below it the mint-to-lime ramp collapses to one pale
  // grey-green and the field stops being a gradient, which is the only thing
  // making it Mintlify's field rather than a generic wave.
  const opacity = at(Math.min(1, ink), 1, 0.42);

  // The traffic thickens across the read. It starts before the beat does, so
  // the surge has no beginning of its own — the page is simply busier than it
  // was a moment ago.
  const rush = sinInOut(win(frame, BEAT.features + 240, BEAT.features + 360));
  const particleSpeed = at(rush, 1.15, 2.2);
  const particleSparse = at(rush, 0.32, 0.7);
  const particleLength = at(f, 110, 150);
  const particleSize = at(rush, 3.4, 4.4);

  // TWO particles per ribbon once the product is on screen. Their shipped
  // value is 1, which is right for a hero that must not compete with a
  // headline and wrong for a film whose whole claim is traffic volume — at 1
  // there are four or five dots in frame at any instant, which reads as
  // "occasional" rather than "two billion".
  const particleCount = rush > 0.35 ? 2 : 1;

  // The ends dissolve only at the very end, so the closing lockup sits in open
  // paper instead of inside a full-bleed texture.
  const edgeFade =
    sinInOut(win(frame, BEAT.lockup - 20, BEAT.lockup + 70)) * 0.22;

  return {
    width: W,
    height: H,
    amplitude,
    spacing,
    strokeWidth,
    opacity,
    particleSpeed,
    particleSparse,
    particleLength,
    particleSize,
    particleCount,
    edgeFade,
  };
};

/**
 * A SECOND field, behind the first.
 *
 * One canvas was the honest port and it is also flat — twenty-four strokes all
 * at the same distance, which gives the frame no depth for thirty-seven
 * seconds. This layer is the same function at a different seed, tilted five
 * degrees, wider in amplitude and at a third of the contrast, so it reads as
 * the same field further away rather than as a second decoration.
 *
 * The tilt is what does the work. Two parallel line fields at the same angle
 * moiré; five degrees apart they cross, and crossings are what the eye reads
 * as space. `rotate` is a parameter Mintlify ships and leaves at 0.
 */
export const depthFieldAt = (frame: number): Partial<RibbonSettings> => {
  const base = fieldAt(frame);
  const f = flatten(frame);
  return {
    ...base,
    rotate: at(f, -5.5, -2.2),
    amplitude: (base.amplitude ?? 0) * 1.45 + 18,
    spacing: (base.spacing ?? 5) * 1.28,
    strokeWidth: 1,
    opacity: (base.opacity ?? 1) * 0.34,
    particleSeed: 4096,
    particleSparse: 0.22,
    particleSize: 2.6,
    particleCount: 1,
    edgeFade: Math.max(base.edgeFade ?? 0, 0.06),
  };
};

/**
 * Their own line-by-line draw-on, used once, at frame 0.
 *
 * The film opens on an empty sheet of paper and the brand's own hero writes
 * itself onto it over three and a half seconds. Nothing else in the cut has an
 * entrance, because after this the field never leaves.
 */
export const revealAt = (frame: number) => win(frame, 2, 86);

/**
 * The y a flat rule sits at, in canvas space. Everything the page and the
 * counter draw is laid out against this, which is what makes their content sit
 * ON the field rather than over it.
 */
export const ruleY = (line: number, frame: number) => {
  const spacing = at(flatten(frame), 4.9, 42);
  return H / 2 + (line / 23 - 0.5) * 24 * spacing;
};
