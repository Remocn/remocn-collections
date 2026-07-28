import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

import { EXPO, FADE, fadeIn, travel } from "../motion";
import { PROVIDERS, SOCKETS } from "../providers";
import { Paper } from "../stage";
import {
  AXIS_VEC,
  BODY_SM,
  CAPTION,
  CLAMP,
  H3,
  INK,
  MUTED_FG,
  PAD,
  R_XL,
  SANS,
  SIDEBAR,
  SOFT,
  TIGHT,
} from "../theme";

/**
 * 5 — The swap. The longest scene in the film (132f), and the only one that is
 * really about a mechanism rather than a claim.
 *
 * LaunchFast's actual product promise is not "it has auth" — every boilerplate
 * has auth. It is that any provider can be pulled out and replaced without the
 * rest of the app noticing. Their copy states it twice:
 *
 *   "No provider lock-in. Use Stripe or Polar, Postgres or MongoDB, Resend or
 *    Postmark."
 *   "Tired of ripping out Stripe because a client wants Lemon Squeezy? Or
 *    swapping Postgres for Supabase halfway through a build?"
 *
 * So the beat is three sockets that never stop swapping their occupant. The
 * marks are the real ones from LaunchFast's own /logos folder and they keep
 * their own colours — see providers.ts for why that is the point rather than an
 * oversight.
 *
 * THE THREE ROWS RUN ON DIFFERENT, MUTUALLY PRIME-ISH PERIODS (29/34/41 frames)
 * with different phase offsets. This is the whole reason the scene doesn't feel
 * mechanical: three sockets on a shared 30-frame clock is a metronome with
 * three arms, and the eye locks onto the beat within two cycles and stops
 * looking. On staggered periods the swaps never line up twice in the shot, so
 * there is no pattern to learn and the frame stays busy without ever being
 * synchronised.
 */

const CARD = 250;
const MARK_BOX = 120;

/** frames a swap takes, and how long the board holds still before the first */
const SWAP_LEN = 15;
const FIRST_SWAP = 20;

const ROWS = [
  { period: 29, offset: 0 },
  { period: 34, offset: 13 },
  { period: 41, offset: 6 },
] as const;

const [UX, UY] = AXIS_VEC;

/**
 * ===========================================================================
 * The socket is a DECK, and a swap deals one card off the top.
 * ===========================================================================
 *
 * The first version ejected the outgoing mark laterally along the 45-degree
 * exhaust axis and brought the incoming one in from the opposite corner. It was
 * consistent with the film's axis but it said the wrong thing: a lateral swap
 * reads as "that object left and a different object arrived from somewhere
 * else" — two places. LaunchFast's claim is the opposite of that. The socket is
 * ONE place, and what is plugged into it changes.
 *
 * So the swap now happens in DEPTH. Each socket holds the row's providers
 * stacked behind one another; a swap advances the whole stack by one rank while
 * the front card is dealt off toward the viewer. Two things come free:
 *
 *   - it is the product, stated in motion. One socket, changing occupant.
 *   - the stack itself says "there are more of these behind", which the little
 *     roster row underneath previously had to carry alone.
 *
 * BLUR IS TIED TO SCALE, ALWAYS. That is the whole difference between depth and
 * a defect. A mark that softens without shrinking reads as out of focus, i.e.
 * as a rendering mistake; a mark that shrinks AND softens reads as further
 * away. Neither is allowed to move without the other, and the radius tops out
 * at 11px — big blur radii are their own kind of cheapness.
 *
 * The ranks below are sampled at CONTINUOUS positions, so during a swap every
 * card is somewhere between two ranks and the deck moves as one object rather
 * than as four independently animating marks.
 */

/**
 * Rank 0 is the front card; deeper ranks are smaller, softer, dimmer, and set
 * further back along the film's own 45-degree axis.
 *
 * THE OFFSET IS THE WHOLE THING. The first attempt used 15/27px against a 120px
 * mark, which put the deeper cards almost exactly behind the front one — so all
 * that showed was a soft coloured fringe leaking out from the edges. That does
 * not read as a stack, it reads as a coloured glow around the logo, which is
 * both the wrong message and on the house list of things never to do.
 *
 * At 52px the card behind is separated by more than a third of a mark and reads
 * as a second object at a second depth rather than as fringe. Separation does
 * the work, so the blur comes down to 4 — once two cards are clearly distinct
 * the blur only has to say "further away" instead of carrying the whole depth
 * cue alone, and a lightly-softened logo is still recognisably a logo where a
 * heavily-blurred one is just a coloured smudge.
 *
 * NOTHING IS VISIBLE BEHIND AT REST (`R_ALPHA[1] = 0`). Two attempts at a
 * standing stack both failed for the same reason: a logo held at low opacity
 * behind another logo is not legible as a logo. At 15px offset it was a coloured
 * halo; at 52px with two cards it was two coloured smudges parked in the corner
 * of every card, in a film whose entire palette is black, white and other
 * people's brands. Either way the card acquired permanent clutter to communicate
 * something the roster row underneath already says better, by name.
 *
 * So the deck is IMPLICIT. At rest each socket holds exactly one sharp mark. The
 * depth only becomes visible during a swap, which is when it means something:
 * the front card is dealt forward past the viewer while the next one rises out
 * of the blur behind it. Two cards on screen, once every couple of seconds,
 * instead of three on screen permanently.
 */
const R_SCALE = [1, 0.78, 0.62, 0.56];
const R_BLUR = [0, 8, 11, 13];
const R_ALPHA = [1, 0, 0, 0];
const R_OFFSET = [0, 52, 88, 110];

const ProviderMark: React.FC<{ src: string; box: number; alt: string }> = ({
  src,
  box,
  alt,
}) => (
  <img
    src={src}
    alt={alt}
    width={box}
    height={box}
    style={{ width: box, height: box, objectFit: "contain", display: "block" }}
  />
);

/** piecewise-linear sample of a rank table at a continuous rank */
const atRank = (table: readonly number[], e: number): number => {
  const i = Math.floor(e);
  const f = e - i;
  const lo = table[Math.max(0, Math.min(table.length - 1, i))];
  const hi = table[Math.max(0, Math.min(table.length - 1, i + 1))];
  return lo + (hi - lo) * f;
};

/**
 * The departing card, at ranks between 0 and -1. It goes FORWARD, past the
 * viewer — scaling up and softening as it leaves — which is what makes this a
 * deck being dealt rather than a cross-fade. The arriving card comes from
 * behind and sharpens; both scale up, but one passes 1 on its way out and the
 * other approaches 1 on its way in, so the two events never look alike.
 */
const dealt = (t: number) => ({
  scale: 1 + t * 0.16,
  blur: t * 10,
});

const Socket: React.FC<{
  local: number;
  row: number;
}> = ({ local, row }) => {
  const { period, offset } = ROWS[row];
  const socket = SOCKETS[row];
  const keys = socket.keys;
  const L = keys.length;

  /**
   * `since` counts frames from this row's FIRST swap, not from frame zero, so
   * every row is guaranteed to open on `keys[0]` and hold there until it has
   * something to do. Deriving the index straight from `floor((local - offset) /
   * period)` starts at n = -1 for any row with an offset, which opens the socket
   * on the LAST provider in its list and then jumps.
   */
  const since = local - (FIRST_SWAP + offset);
  const settled = since < 0;
  const n = settled ? 0 : Math.floor(since / period);
  const phase = settled ? 0 : since - n * period;

  /**
   * TWO CLOCKS, per the house rule that no two properties of one element share a
   * curve or a length. The deck's POSITION in depth rides a long expo; its
   * opacity rides a shorter quad. Sampling the rank tables at two different
   * progresses is what stops the swap reading as one flat dissolve.
   */
  const qT = interpolate(phase, [0, SWAP_LEN], [0, 1], { ...CLAMP, easing: EXPO });
  const qA = interpolate(phase, [0, SWAP_LEN * 0.62], [0, 1], {
    ...CLAMP,
    easing: FADE,
  });

  /**
   * ANTICIPATION, now in the same axis as the swap. The card dips a little in
   * depth for the three frames before its occupant is dealt, then recovers. It
   * is legitimate here precisely because the card is ALREADY ON SCREEN — on an
   * entrance the wind-up would be spent off-frame and buy nothing.
   */
  const untilSwap = settled ? -since : period - phase;
  const windUp = untilSwap <= 3 && untilSwap >= 0 ? (3 - untilSwap) / 3 : 0;
  const recoil = settled
    ? 0
    : interpolate(phase, [0, 14], [1, 0], { ...CLAMP, easing: EXPO });
  const cardScale = 1 - windUp * 0.016 + recoil * 0.008;

  // four cards: the one being dealt, the one taking its place, and two behind
  const deck = [0, 1, 2, 3].map((k) => {
    const key = keys[(n + k) % L];
    const eT = k - qT;
    const eA = k - qA;

    if (eT < 0) {
      const d = dealt(Math.min(1, -eT));
      return {
        key: `${key}-${n + k}`,
        src: PROVIDERS[key].src,
        label: PROVIDERS[key].label,
        scale: d.scale,
        blur: d.blur,
        // leaves faster than it travels — asymmetric, and it must be gone
        // before it would otherwise overlap the card arriving behind it
        alpha: Math.max(0, 1 + eA * 1.6),
        offset: 0,
        z: 10,
      };
    }
    return {
      key: `${key}-${n + k}`,
      src: PROVIDERS[key].src,
      label: PROVIDERS[key].label,
      scale: atRank(R_SCALE, eT),
      blur: atRank(R_BLUR, eT),
      alpha: atRank(R_ALPHA, Math.max(0, eA)),
      offset: atRank(R_OFFSET, eT),
      z: 9 - k,
    };
  });

  /** which roster mark is currently at rank 0 — smooth, so nothing pops */
  const front = n + qT;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <div
        style={{
          position: "relative",
          width: CARD,
          height: CARD,
          borderRadius: R_XL,
          background: SIDEBAR,
          border: `2px dotted ${SOFT}`,
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${cardScale})`,
          willChange: "transform",
        }}
      >
        {deck.map((c) =>
          c.alpha <= 0.002 ? null : (
            <div
              key={c.key}
              style={{
                position: "absolute",
                zIndex: c.z,
                opacity: c.alpha,
                transform: `translate(${c.offset * -UX}px, ${c.offset * -UY}px) scale(${c.scale})`,
                filter: c.blur > 0.05 ? `blur(${c.blur.toFixed(2)}px)` : undefined,
                willChange: "transform",
              }}
            >
              <ProviderMark src={c.src} box={MARK_BOX} alt={c.label} />
            </div>
          ),
        )}
      </div>

      {/*
        The row's full roster, small. The front one is at full weight and the
        rest sit back — so the frame says "five of these, one plugged in" without
        a single word of enumeration. The stack above now says the same thing in
        the object itself; this row is what names them.
      */}
      <div style={{ display: "flex", gap: 16, justifyContent: "center", height: 30 }}>
        {keys.map((k, i) => {
          // distance forward from the front card, wrapped — 0 is active
          const d = (((i - front) % L) + L) % L;
          const act = d < 1 ? 1 - d : d > L - 1 ? d - (L - 1) : 0;
          return (
            <img
              key={k}
              src={PROVIDERS[k].src}
              alt={PROVIDERS[k].label}
              width={26}
              height={26}
              style={{
                width: 26,
                height: 26,
                objectFit: "contain",
                opacity: 0.25 + 0.75 * act,
                filter: `grayscale(${(1 - act).toFixed(2)})`,
              }}
            />
          );
        })}
      </div>

      <span
        style={{
          fontFamily: SANS,
          fontSize: BODY_SM,
          fontWeight: 500,
          color: INK,
          textAlign: "center",
        }}
      >
        {socket.label}
      </span>
    </div>
  );
};

/**
 * THE BOARD IS FULLY COMPOSED ON FRAME ZERO — heading, all three cards, all
 * three first occupants, both label rows. Nothing has an entrance.
 *
 * This scene arrives as a lit plate sliding in from the right, and a plate
 * carries whatever is printed on it. Giving the board a staggered entrance would
 * mean the plate lands blank and then assembles itself — two events where the
 * boundary is supposed to deliver one. What animates here is what CHANGES during
 * the shot — the swapping — not what is in it.
 *
 * This is the same rule the week scene follows on the other side of the black
 * room, and the two have to agree: they are the two walls of that room, and a
 * plate that behaves differently on the way out than on the way in makes the
 * room read as two unrelated places.
 */
export const SwapScene: React.FC<{ dwell: number }> = ({ dwell }) => {
  const local = useCurrentFrame();

  return (
    <Paper local={local} dwell={dwell} field fieldAt={-14} fieldOpacity={0.4}>
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          gap: 74,
          paddingLeft: PAD,
          paddingRight: PAD,
        }}
      >
        <span
          style={{
            fontFamily: SANS,
            fontSize: H3,
            fontWeight: 500,
            color: INK,
            letterSpacing: TIGHT,
          }}
        >
          No provider lock-in.
        </span>

        <div style={{ display: "flex", gap: 78 }}>
          {SOCKETS.map((s, i) => (
            <Socket key={s.label} local={local} row={i} />
          ))}
        </div>

        <span
          style={{
            fontFamily: SANS,
            fontSize: CAPTION,
            fontWeight: 400,
            color: MUTED_FG,
            opacity: fadeIn(local, 84, 14),
            transform: `translateX(${travel(local, 84, -14, 8)}px)`,
          }}
        >
          Change your mind later without a rewrite.
        </span>
      </AbsoluteFill>
    </Paper>
  );
};
