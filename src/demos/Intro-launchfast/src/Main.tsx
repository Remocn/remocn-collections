import React from "react";
import { AbsoluteFill } from "remotion";

import { Beat, Film, layout } from "./film";
import { INTER } from "./fonts";
import { Board } from "./scenes/board";
import { Frameworks } from "./scenes/frameworks";
import { Launch } from "./scenes/launch";
import { Outro } from "./scenes/outro";
import { Price } from "./scenes/price";
import { Rating } from "./scenes/rating";
import { Reveal } from "./scenes/reveal";
import { Swap } from "./scenes/swap";

/**
 * ===========================================================================
 * introducing-launchfast
 * ===========================================================================
 *
 * The cut. Read this file as the edit decision list: every scene's length, its
 * ground, and the mechanism that brings it in are here and nowhere else, so
 * the film's rhythm is one screen of code you can retime without opening a
 * scene.
 *
 * Two things are deliberate and easy to undo by accident:
 *
 * DWELLS ARE NOT ROUND AND NOT EQUAL. 132 / 118 / 100 / 66 / 60 / 76 / 92 / 92.
 * A cut where every scene is 90 frames has a pulse the viewer learns by the
 * third scene, and after that they are waiting rather than watching.
 *
 * NO TWO ADJACENT BOUNDARIES SHARE A MECHANISM. wipe ↗ / push / slide → /
 * flick ↗ / flick ↗ / slide ↑ / wipe ↗ (dragging) — seven seams, and the
 * direction varies as well as the kind. The last one is the opening device
 * again, this time hauling the lockup up the axis behind its front: the only
 * repeated mechanism in the film, and it closes the bracket the first one
 * opened.
 *
 * An earlier cut opened on two problem beats — a week rail eaten by plumbing,
 * then a provider ripped out of its socket while five wires snapped. The
 * teardown was cut because its diagram (socket, wires, five dependents) is the
 * same one `swap` uses eighty frames later, and a shot that pays off twice
 * spends its surprise the first time. The week rail went with it. Both scenes
 * are gone from the tree; restoring either is one line here.
 */

export const BEATS: Beat[] = [
  // the mark builds itself: ring fills, rocket flies inside it, ring closes,
  // floods to the disc, wordmark opens. One clock, no cut.
  { id: "reveal", dwell: 132, enter: { kind: "cut" }, tone: 0, render: Reveal },

  // ---- the product --------------------------------------------------------
  { id: "board", dwell: 118, enter: { kind: "wipe" }, tone: 0, render: Board },
  { id: "swap", dwell: 100, enter: { kind: "push" }, tone: 0, render: Swap },
  {
    id: "frameworks",
    dwell: 66,
    enter: { kind: "slide", dir: "right" },
    tone: 0,
    render: Frameworks,
  },

  // ---- the axis turns, and the ground changes exactly once ----------------
  { id: "launch", dwell: 60, enter: { kind: "flick" }, tone: 1, render: Launch },

  // ---- the close, split three ways ---------------------------------------
  // One outro carrying price + rating + count + domain + lockup meant the
  // strongest number in the pitch (a one-time price in a subscription
  // category) was read past. Each now owns a beat.
  // `launch` is a travelling shot, so it leaves the way it came: everything
  // flies on up the axis and off frame, and the price arrives from below left
  // on the same vector. A scene of objects visibly in flight cannot stop and
  // dissolve — that reads as the film abandoning the move, not finishing it.
  // The only place in the cut where two adjacent seams share a mechanism, and
  // it is deliberate: one shot, entered and left on one vector.
  { id: "price", dwell: 76, enter: { kind: "flick", solo: true }, tone: 1, render: Price },
  { id: "rating", dwell: 92, enter: { kind: "slide", dir: "up" }, tone: 1, render: Rating },
  // The film's last move is the launch axis, one more time: the streak front
  // sweeps up-right and HAULS the lockup into frame behind it, from below
  // left. A plain wipe uncovered the lockup where it already sat, which is why
  // it appeared out of nowhere — a front with nothing behind it is a curtain,
  // not a move.
  { id: "outro", dwell: 92, enter: { kind: "wipe", drag: true }, tone: 1, render: Outro },
];

export const TOTAL = layout(BEATS).total;

export const Main: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: INTER }}>
    <Film beats={BEATS} />
  </AbsoluteFill>
);
