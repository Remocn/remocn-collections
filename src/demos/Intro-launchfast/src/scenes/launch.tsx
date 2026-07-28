import React from "react";
import { AbsoluteFill, Img, interpolate } from "remotion";

import { SceneProps } from "../film";
import { CLAMP, EXPO, camera, fadeIn, jitter, stagger } from "../motion";
import { Depth, Words } from "../stage";
import { logoSrc } from "../providers";
import { AXIS, SKY_1 } from "../theme";

/**
 * BEAT 8 — the rotation, and the film's only change of ground.
 *
 * Everything up to here has travelled on the horizontal, because the first act
 * is about work and work is flat. This is where the axis turns: the `flick`
 * boundary carries the ink ground in on a front running up and to the right,
 * and from this frame on nothing in the film moves horizontally again.
 *
 * The lattice does not change — the same dots that read as graph paper on
 * white read as a starfield on black. That is why the film can go from the
 * desk to the sky without redrawing its own material, and it is why the ground
 * changes exactly once, here, where it means something.
 *
 * The deploy targets keep their own colours on white chips, the way the site
 * itself shows them. Recolouring another company's mark to match a film
 * palette is the one thing this cut will not do.
 */

const TARGETS = [
  { file: "vercel.svg", h: 54, speed: 1.0 },
  { file: "cloudflare-workers.svg", h: 74, speed: 0.82 },
  { file: "netlify.svg", h: 70, speed: 1.14 },
  { file: "fly.svg", h: 76, speed: 0.9 },
  { file: "nodejs.svg", h: 68, speed: 1.06 },
  { file: "aws-amplify.svg", h: 66, speed: 0.94 },
];

const CHIP = 156;
/** the band's centre, pushed up-left so the line at the bottom stays clear */
const BAND = { x: 872, y: 448, across: 208 };

export const Launch: React.FC<SceneProps> = ({ local, dwell, lead }) => {
  const cam = camera(local, dwell, 0, 0.05);

  return (
    <AbsoluteFill>
      <Depth scale={cam}>
        <AbsoluteFill>
          {TARGETS.map((target, i) => {
            // laid out ACROSS the axis, then each one travels ALONG it. Placing
            // them in (along, across) and projecting back would put them on a
            // different line than the one they move on.
            const across = (i - (TARGETS.length - 1) / 2) * BAND.across;
            const ax = -AXIS.y * across;
            const ay = AXIS.x * across;

            // They are ALREADY moving when the boundary hands the frame over:
            // the entrance starts before local 0, so the scene the flick
            // reveals is mid-flight rather than a plate that lands blank and
            // then assembles itself.
            const at = lead - 15 + stagger(i, 4.5, 0.72, 1.5, "lch");
            const t = interpolate(local, [at, at + 30], [0, 1], {
              ...CLAMP,
              easing: EXPO,
            });
            // it keeps going after it lands — this is a travelling shot, not a
            // set of things that arrive and freeze
            const glide = interpolate(local, [at + 30, dwell], [0, 96], CLAMP);
            const d = (1 - t) * -(290 + jitter(`lch-d-${i}`, 80)) + glide;
            const lag = jitter(`lch-l-${i}`, 42);

            return (
              <div
                key={target.file}
                style={{
                  position: "absolute",
                  left: BAND.x - CHIP / 2 + ax + lag * AXIS.x,
                  top: BAND.y - CHIP / 2 + ay + lag * AXIS.y,
                  width: CHIP,
                  height: CHIP,
                  translate: `${AXIS.x * d * target.speed}px ${
                    AXIS.y * d * target.speed
                  }px`,
                  opacity: fadeIn(local, at, 8),
                }}
              >
                {/* the exhaust: a tail on the axis, behind the chip */}
                <div
                  style={{
                    position: "absolute",
                    left: CHIP / 2 - 9,
                    top: CHIP / 2,
                    width: 18,
                    height: 300,
                    borderRadius: 9,
                    rotate: "45deg",
                    transformOrigin: "50% 0%",
                    background:
                      "linear-gradient(180deg, rgba(250,250,250,0.6), rgba(250,250,250,0))",
                    opacity: (1 - t) * 0.9 + 0.22,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 26,
                    background: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    // blur tied to speed, and only while it is still moving
                    filter: `blur(${(1 - t) * 5}px)`,
                  }}
                >
                  <Img
                    src={logoSrc(target.file)}
                    style={{ height: target.h, width: "auto", maxWidth: 116 }}
                  />
                </div>
              </div>
            );
          })}

          <Words
            text="Deploy where your users are."
            at={lead + 16}
            local={local}
            size={52}
            weight={500}
            color={SKY_1}
            seed="lch-h"
            style={{ position: "absolute", left: 214, top: 878, maxWidth: 900 }}
          />
        </AbsoluteFill>
      </Depth>
    </AbsoluteFill>
  );
};
