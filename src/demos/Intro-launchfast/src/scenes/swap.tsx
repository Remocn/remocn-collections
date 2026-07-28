import React from "react";
import { AbsoluteFill, Easing, Img, interpolate } from "remotion";

import { SceneProps } from "../film";
import { CLAMP, EXPO, camera, depthBlur } from "../motion";
import { Depth, Words } from "../stage";
import { logoSrc } from "../providers";
import { INK, MUTED, SANS, H, W } from "../theme";

/**
 * BEAT 6 — the other half of the rhyme.
 *
 * Same socket as BEAT 2, same five dependents, same dotted wires, drawn at the
 * same proportions. The only difference is what happens when the occupant
 * changes: there, five wires snapped and the app scattered; here, NOTHING ELSE
 * ON SCREEN MOVES. Not the wires, not the dependents, not by a pixel. The
 * stillness is the argument, and it only works because the viewer watched the
 * other version ninety frames ago.
 *
 * The swap happens in DEPTH, not laterally. A sideways eject says "that left
 * and a different thing arrived from somewhere else" — two places. Depth says
 * "one socket, changing occupant", which is the product claim exactly. The
 * outgoing mark is dealt forward past the viewer while the next rises out of
 * blur behind it.
 *
 * Blur is always tied to scale. Softening without shrinking reads as out of
 * focus, i.e. as a defect; softening AND shrinking reads as distance. And the
 * deck stays implicit — there is never a second mark parked at low opacity
 * behind the first, because a logo behind a logo is not legible as a logo, it
 * is a coloured smudge.
 */

const SOCKET = { x: 246, y: 330, w: 420, h: 420 };
const DEPS = ["users", "sessions", "verification", "waitlist", "billing"];
const DEP_X = 1160;
const DEP_W = 340;
const DEP_H = 92;
const DEP_TOP = 210;
const DEP_GAP = 136;

/** the site's own "Bring Your Own Database" list, in its own order */
const CYCLE = [
  { file: "postgresql.svg", h: 170 },
  { file: "mongodb.svg", h: 170 },
  { file: "redis.svg", h: 150 },
  { file: "sqlite.svg", h: 120 },
  { file: "supabase.svg", h: 160 },
];

const FIRST = 20;
const PERIOD = 19;

/**
 * The signal.
 *
 * A short bar runs each wire from the socket out to its card, over and over.
 * It costs the scene nothing it was protecting: the geometry is still exactly
 * as still as it was — nothing moves by a pixel — but the board is now
 * demonstrably live while the occupant changes, which is the claim. A diagram
 * that holds perfectly still for a hundred frames reads as a diagram; one with
 * traffic on it reads as an app.
 *
 * Implemented with `pathLength={1}`, which normalises the dash units to the
 * path's own length so a bar can be specified as a fraction of the wire
 * regardless of how long that wire actually is — the five curves here are all
 * different lengths and would otherwise need five different dash arrays.
 *
 * The periods are mutually non-harmonic on purpose. Five wires on the same
 * period is a metronome; even 30/35/40 re-syncs often enough to read as a
 * pulse, which is the one thing the negative list forbids.
 */
const WIRE = [
  { period: 31, start: 6 },
  { period: 43, start: 12 },
  { period: 37, start: 3 },
  { period: 29, start: 16 },
  { period: 41, start: 9 },
];

/** the bar's length, as a fraction of its wire */
const SEG = 0.075;
/** brisk out of the socket, easing into the card — a signal arrives somewhere */
const SIGNAL = Easing.bezier(0.32, 0, 0.22, 1);

export const Swap: React.FC<SceneProps> = ({ local, dwell, lead }) => {
  const cam = camera(local, dwell, 0, 0.026);
  const t0 = lead;
  const sockY = SOCKET.y + SOCKET.h / 2;

  /** where wire `i`'s bar is (0..1), and how long ago one landed on its card */
  const signal = (i: number) => {
    const w = WIRE[i];
    const since = local - w.start;
    if (since < 0) return { t: -1, arrived: 0 };
    const t = SIGNAL((since % w.period) / w.period);
    // only after a full cycle has actually run, or every card ticks on frame 0
    const arrived =
      since < w.period
        ? 0
        : interpolate(since % w.period, [0, 11], [1, 0], CLAMP);
    return { t, arrived };
  };

  return (
    <AbsoluteFill>
      <Depth scale={cam}>
        <AbsoluteFill>
          {/* the wires. Identical to BEAT 2 and completely still. */}
          <svg
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            style={{ position: "absolute", inset: 0, overflow: "visible" }}
          >
            {DEPS.map((dep, i) => {
              const y = DEP_TOP + DEP_GAP * i + DEP_H / 2;
              const d = `M ${SOCKET.x + SOCKET.w} ${sockY} C ${
                SOCKET.x + SOCKET.w + 220
              } ${sockY}, ${DEP_X - 220} ${y}, ${DEP_X} ${y}`;
              const { t } = signal(i);
              return (
                <React.Fragment key={dep}>
                  <path
                    d={d}
                    fill="none"
                    stroke="rgba(10,10,10,0.4)"
                    strokeWidth={2.5}
                    strokeDasharray="3 9"
                    strokeLinecap="round"
                  />
                  {t >= 0 ? (
                    <path
                      d={d}
                      pathLength={1}
                      fill="none"
                      stroke={INK}
                      strokeWidth={4}
                      strokeLinecap="round"
                      // gap 3 > the path, so exactly ONE bar exists per wire
                      // and it never wraps round to chase itself
                      strokeDasharray={`${SEG} 3`}
                      strokeDashoffset={SEG - t * (1 + SEG)}
                      // it does not pop into existence at the socket or vanish
                      // at the card — both ends of the run are soft
                      opacity={interpolate(t, [0, 0.1, 0.86, 1], [0, 0.9, 0.9, 0], CLAMP)}
                    />
                  ) : null}
                </React.Fragment>
              );
            })}
          </svg>

          <div
            style={{
              position: "absolute",
              left: SOCKET.x,
              top: SOCKET.y,
              width: SOCKET.w,
              height: SOCKET.h,
              border: "2px dotted rgba(10,10,10,0.34)",
              borderRadius: 16,
              background: "#ffffff",
              overflow: "hidden",
            }}
          >
            {CYCLE.map((item, i) => {
              const inAt = i === 0 ? -40 : FIRST + PERIOD * (i - 1);
              const outAt = FIRST + PERIOD * i;
              const last = i === CYCLE.length - 1;

              // rising out of blur from behind
              const rise = interpolate(local, [inAt, inAt + 16], [0, 1], {
                ...CLAMP,
                easing: EXPO,
              });
              // dealt forward past the viewer — shorter than the arrival, and
              // it accelerates where the arrival decelerated
              const gone = last
                ? 0
                : interpolate(local, [outAt, outAt + 9], [0, 1], {
                    ...CLAMP,
                    easing: EXPO,
                  });

              const scale = 0.68 + rise * 0.32 + gone * 0.55;
              if (rise <= 0 || gone >= 1) return null;

              return (
                <div
                  key={item.file}
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    scale,
                    filter: `blur(${depthBlur(scale)}px)`,
                    opacity:
                      interpolate(rise, [0, 0.35], [0, 1], CLAMP) *
                      (1 - interpolate(gone, [0, 0.55], [0, 1], CLAMP)),
                  }}
                >
                  <Img
                    src={logoSrc(item.file)}
                    style={{ height: item.h, width: "auto", maxWidth: 330 }}
                  />
                </div>
              );
            })}
          </div>
          <div
            style={{
              position: "absolute",
              left: SOCKET.x,
              top: SOCKET.y + SOCKET.h + 24,
              width: SOCKET.w,
              textAlign: "center",
              fontFamily: SANS,
              fontSize: 26,
              fontWeight: 500,
              color: MUTED,
            }}
          >
            database
          </div>

          {DEPS.map((dep, i) => {
            // the card acknowledges the bar and nothing else: border contrast
            // only, decaying over eleven frames. No scale, no lift, no shift —
            // the stillness of this diagram is the scene's whole argument, and
            // a card that bounced when it was written to would spend it.
            const { arrived } = signal(i);
            return (
            <div
              key={dep}
              style={{
                position: "absolute",
                left: DEP_X,
                top: DEP_TOP + DEP_GAP * i,
                width: DEP_W,
                height: DEP_H,
                border: `2px dotted rgba(10,10,10,${0.34 + arrived * 0.34})`,
                borderRadius: 10,
                background: "#ffffff",
                display: "flex",
                alignItems: "center",
                paddingLeft: 28,
                fontFamily: SANS,
                fontSize: 27,
                fontWeight: 500,
                color: INK,
              }}
            >
              {dep}
            </div>
            );
          })}

          <Words
            text="Change your mind later, without a rewrite."
            at={t0 + 52}
            local={local}
            size={44}
            weight={500}
            color={MUTED}
            seed="swap-h"
            style={{ position: "absolute", left: SOCKET.x, top: 862, maxWidth: 1200 }}
          />
        </AbsoluteFill>
      </Depth>
    </AbsoluteFill>
  );
};
