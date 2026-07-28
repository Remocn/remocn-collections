import React from "react";
import { AbsoluteFill, Img, interpolate } from "remotion";

import { SceneProps } from "../film";
import { CLAMP, EXPO, SETTLE, camera, fadeIn, stagger } from "../motion";
import { Depth } from "../stage";
import { logoSrc } from "../providers";
import { INK, MUTED, SANS } from "../theme";

/**
 * BEAT 7 — one framework, the same everything else.
 *
 * The shortest developed beat in the film (66 frames) and the only one whose
 * subject is a selection. A dotted marquee travels across three cards; the
 * strip of socket names underneath does not change as it goes, which is the
 * whole claim — "Same integrations, your preferred stack."
 *
 * The marquee moves with ANTICIPATION: three frames of counter-move away from
 * its target before it commits. On an element already on screen that reads as
 * intent; without it a rectangle simply teleports between positions on a nice
 * curve, which is what generated motion looks like.
 */

const CARD_W = 380;
const CARD_H = 292;
const GAP = 60;
const LEFT = (1920 - (3 * CARD_W + 2 * GAP)) / 2;
const TOP = 286;

const KITS = [
  { id: "astro", name: "Astro", file: "astro.svg", h: 108 },
  { id: "nextjs", name: "Next.js", file: "nextjs.svg", h: 100 },
  { id: "sveltekit", name: "SvelteKit", file: "sveltekit.svg", h: 108 },
];

const MODULES = [
  "auth",
  "database",
  "payments",
  "storage",
  "email",
  "analytics",
  "blog",
  "docs",
  "deploy",
];

/** the marquee lands on card n at these local frames */
const STOPS = [10, 28, 44];

export const Frameworks: React.FC<SceneProps> = ({ local, dwell, lead }) => {
  const cam = camera(local, dwell, 0, 0.024);

  // which card the marquee is heading for, and how far along it is
  let idx = 0;
  for (let i = 0; i < STOPS.length; i += 1) {
    if (local >= lead + STOPS[i]) idx = i;
  }
  const prev = Math.max(0, idx - 1);
  const at = lead + STOPS[idx];
  // 3 frames of pull-back before each move — the anticipation
  const t = interpolate(
    local,
    [at - 11, at - 8, at + 12],
    [0, -0.13, 1],
    { ...CLAMP, easing: EXPO },
  );
  const pos = idx === 0 ? 0 : prev + (idx - prev) * Math.max(0, t);
  const markX = LEFT + pos * (CARD_W + GAP);

  return (
    <AbsoluteFill>
      <Depth scale={cam}>
        <AbsoluteFill>
          {KITS.map((kit, i) => {
            const near = 1 - Math.min(1, Math.abs(pos - i));
            return (
              <div
                key={kit.id}
                style={{
                  position: "absolute",
                  left: LEFT + i * (CARD_W + GAP),
                  top: TOP,
                  width: CARD_W,
                  height: CARD_H,
                  border: "2px dotted rgba(10,10,10,0.26)",
                  borderRadius: 16,
                  background: "#ffffff",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 26,
                  // the selected card lifts a hair — a consequence of the
                  // marquee's position, not a second timeline
                  scale: 1 + near * 0.035,
                  opacity: 0.55 + near * 0.45,
                }}
              >
                <Img
                  src={logoSrc(kit.file)}
                  style={{ height: kit.h, width: "auto", maxWidth: 260 }}
                />
                <div
                  style={{
                    fontFamily: SANS,
                    fontSize: 30,
                    fontWeight: 500,
                    color: INK,
                  }}
                >
                  {kit.name}
                </div>
              </div>
            );
          })}

          {/* the marquee */}
          <div
            style={{
              position: "absolute",
              left: markX - 16,
              top: TOP - 16,
              width: CARD_W + 32,
              height: CARD_H + 32,
              border: "3px dotted rgba(10,10,10,0.72)",
              borderRadius: 22,
              opacity: fadeIn(local, lead + 4, 8),
            }}
          />

          {/* what does NOT change as the marquee moves */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 700,
              width: 1920,
              display: "flex",
              justifyContent: "center",
              gap: 14,
            }}
          >
            {MODULES.map((m, i) => {
              const a = lead + 2 + stagger(i, 2.4, 0.8, 0.9, "fw");
              return (
                <div
                  key={m}
                  style={{
                    border: "2px dotted rgba(10,10,10,0.3)",
                    borderRadius: 999,
                    padding: "12px 26px",
                    fontFamily: SANS,
                    fontSize: 24,
                    fontWeight: 500,
                    color: MUTED,
                    background: "#ffffff",
                    opacity: fadeIn(local, a, 9),
                    scale: interpolate(local, [a, a + 20], [0.9, 1], {
                      ...CLAMP,
                      easing: SETTLE,
                    }),
                  }}
                >
                  {m}
                </div>
              );
            })}
          </div>

          <div
            style={{
              position: "absolute",
              left: 0,
              top: 806,
              width: 1920,
              textAlign: "center",
              fontFamily: SANS,
              fontSize: 34,
              fontWeight: 500,
              color: MUTED,
              opacity: fadeIn(local, lead + 34, 10),
            }}
          >
            Same integrations, your preferred stack.
          </div>
        </AbsoluteFill>
      </Depth>
    </AbsoluteFill>
  );
};
