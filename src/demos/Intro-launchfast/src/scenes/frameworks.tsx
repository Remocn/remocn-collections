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
/** the row's vertical centre line — every card is centred on it, whatever its size */
const MID_Y = 432;

const KITS = [
  // `k` scales this card against the others. Astro is the lead here, so it is
  // physically bigger rather than just scaled up: the marquee has to fit round
  // whichever card it lands on, and a `scale` transform leaves the layout box
  // at its old size, so the frame would sit inside a card it is meant to
  // enclose. Size the box, and let everything else be measured from it.
  { id: "astro", name: "Astro", file: "astro.svg", h: 108, k: 1.2 },
  { id: "nextjs", name: "Next.js", file: "nextjs.svg", h: 100, k: 1 },
  { id: "sveltekit", name: "SvelteKit", file: "sveltekit.svg", h: 108, k: 1 },
];

/**
 * Laid out by accumulation, not by `i * (CARD_W + GAP)` — once one card is a
 * different width, an index-times-pitch formula puts every card after it in
 * the wrong place, and the marquee (which used the same formula) in a fourth
 * wrong place of its own.
 */
const LAYOUT = (() => {
  const boxes = KITS.map((kit) => ({
    w: CARD_W * kit.k,
    h: CARD_H * kit.k,
  }));
  const total =
    boxes.reduce((sum, b) => sum + b.w, 0) + GAP * (KITS.length - 1);
  let x = (1920 - total) / 2;
  return boxes.map((b) => {
    const box = { x, y: MID_Y - b.h / 2, w: b.w, h: b.h };
    x += b.w + GAP;
    return box;
  });
})();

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

  // The marquee is interpolated between LAYOUT boxes rather than stepped by a
  // pitch, so it grows and shrinks as it travels between cards of different
  // sizes — it is always the shape of whatever it is currently enclosing.
  const lo = LAYOUT[Math.floor(pos)] ?? LAYOUT[0];
  const hi = LAYOUT[Math.min(LAYOUT.length - 1, Math.ceil(pos))] ?? LAYOUT[0];
  const f = pos - Math.floor(pos);
  const lerp = (a: number, b: number) => a + (b - a) * f;
  const mark = {
    x: lerp(lo.x, hi.x),
    y: lerp(lo.y, hi.y),
    w: lerp(lo.w, hi.w),
    h: lerp(lo.h, hi.h),
  };

  return (
    <AbsoluteFill>
      <Depth scale={cam}>
        <AbsoluteFill>
          {KITS.map((kit, i) => {
            const near = 1 - Math.min(1, Math.abs(pos - i));
            const box = LAYOUT[i];
            return (
              <div
                key={kit.id}
                style={{
                  position: "absolute",
                  left: box.x,
                  top: box.y,
                  width: box.w,
                  height: box.h,
                  border: "2px dotted rgba(10,10,10,0.26)",
                  borderRadius: 16,
                  background: "#ffffff",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 26 * kit.k,
                  // the selected card lifts a hair — a consequence of the
                  // marquee's position, not a second timeline
                  scale: 1 + near * 0.035,
                  opacity: 0.55 + near * 0.45,
                }}
              >
                {/* the contents scale with the box: a bigger card holding the
                    same small mark reads as an empty card, not a lead one */}
                <Img
                  src={logoSrc(kit.file)}
                  style={{
                    height: kit.h * kit.k,
                    width: "auto",
                    maxWidth: 260 * kit.k,
                  }}
                />
                <div
                  style={{
                    fontFamily: SANS,
                    fontSize: 30 * kit.k,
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
              left: mark.x - 16,
              top: mark.y - 16,
              width: mark.w + 32,
              height: mark.h + 32,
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
