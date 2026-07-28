import React from "react";
import { AbsoluteFill, Img, interpolate } from "remotion";

import { SceneProps } from "../film";
import { CLAMP, EXPO, SETTLE, camera, fadeIn, jitter, stagger } from "../motion";
import { Depth, Words } from "../stage";
import { logoSrc } from "../providers";
import { AXIS, INK, MUTED, SANS } from "../theme";

/**
 * BEAT 5 — the mechanism, and the film's design thesis stated as a diagram.
 *
 * LaunchFast's brand colour is literally `#000`. A film about it could either
 * invent a palette and lie, or notice that the absence IS the product: what
 * you plug in is where the colour comes from. So the board is drawn entirely
 * in ink and dotted rules, and every hue on screen arrives inside somebody
 * else's mark. Nothing here is tinted to match a film palette, because the
 * marks not matching is the point.
 *
 * The wipe that brings this scene in holds it off frame until p=0.56, so the
 * board has to exist at local frame 0 — a plate that lands blank and then
 * assembles itself is two events where the boundary should have given one. The
 * sockets are therefore static structure the wipe simply carries, and only
 * their occupants animate.
 *
 * The occupants arrive ALONG THE LAUNCH AXIS. This is the first scene after
 * the mark, and it is the first scene in which anything moves at 45 degrees.
 */

const CARD_W = 432;
const CARD_H = 272;
const GAP = 60;
const COLS = 3;
const LEFT = (1920 - (COLS * CARD_W + (COLS - 1) * GAP)) / 2;
const TOP = 196;

const SLOTS = [
  { label: "Auth", file: "google.svg", h: 82 },
  { label: "Database", file: "postgresql.svg", h: 88 },
  { label: "Payments", file: "stripe.svg", h: 76 },
  { label: "Storage", file: "supabase.svg", h: 82 },
  { label: "Email", file: "resend.png", h: 60 },
  { label: "Analytics", file: "posthog.svg", h: 74 },
];

export const Board: React.FC<SceneProps> = ({ local, dwell, lead }) => {
  const cam = camera(local, dwell, 0, 0.03);
  const t0 = lead + 2;

  return (
    <AbsoluteFill>
      <Depth scale={cam}>
        <AbsoluteFill>
          {SLOTS.map((slot, i) => {
            const col = i % COLS;
            const row = Math.floor(i / COLS);
            const x = LEFT + col * (CARD_W + GAP);
            const y = TOP + row * (CARD_H + GAP);

            // compressing stagger: the gap between arrivals shrinks, so six
            // sockets accelerate into the last one instead of ticking
            const at = t0 + stagger(i, 7.5, 0.74, 1.6, "board");
            const t = interpolate(local, [at, at + 24], [0, 1], {
              ...CLAMP,
              easing: EXPO,
            });
            // it comes IN along the exhaust axis, from down and to the left
            const d = (1 - t) * (150 + jitter(`board-d-${i}`, 30));
            // the socket's own edge firms up as it is filled — the follow-through
            const seat = interpolate(local, [at + 4, at + 30], [0, 1], {
              ...CLAMP,
              easing: SETTLE,
            });

            return (
              <div
                key={slot.label}
                style={{
                  position: "absolute",
                  left: x,
                  top: y,
                  width: CARD_W,
                  height: CARD_H,
                  border: `2px dotted rgba(10,10,10,${0.24 + seat * 0.2})`,
                  borderRadius: 14,
                  background: "#ffffff",
                }}
              >
                {/* the empty socket, always drawn — the board reads as a board
                    before anything is in it */}
                <div
                  style={{
                    position: "absolute",
                    left: CARD_W / 2 - 62,
                    top: 34,
                    width: 124,
                    height: 124,
                    borderRadius: 62,
                    // gone once it is filled — an empty ring showing through
                    // behind a landed mark reads as a rendering artefact
                    border: `2px dotted rgba(10,10,10,${0.3 * (1 - seat)})`,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 34,
                    width: CARD_W,
                    height: 124,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: fadeIn(local, at, 8),
                    translate: `${-AXIS.x * d}px ${-AXIS.y * d}px`,
                    scale: 0.82 + t * 0.18,
                  }}
                >
                  <Img
                    src={logoSrc(slot.file)}
                    style={{ height: slot.h, width: "auto", maxWidth: 250 }}
                  />
                </div>
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 200,
                    width: CARD_W,
                    textAlign: "center",
                    fontFamily: SANS,
                    fontSize: 27,
                    fontWeight: 500,
                    color: seat > 0.5 ? INK : MUTED,
                  }}
                >
                  {slot.label}
                </div>
              </div>
            );
          })}

          {/* the back half's own event, so the shot develops instead of
              landing and freezing */}
          <Words
            text="Every module ships connected to real providers."
            at={lead + 62}
            local={local}
            size={42}
            weight={500}
            color={MUTED}
            seed="board-h"
            style={{
              position: "absolute",
              left: 0,
              top: 862,
              width: 1920,
              justifyContent: "center",
            }}
          />
        </AbsoluteFill>
      </Depth>
    </AbsoluteFill>
  );
};
