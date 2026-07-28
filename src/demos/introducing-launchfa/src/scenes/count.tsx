import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

import { countUp, fadeIn, stagger, travel } from "../motion";
import { FRAMEWORKS, PROVIDERS } from "../providers";
import { Paper } from "../stage";
import {
  BODY,
  DISPLAY,
  INK,
  MUTED_FG,
  PAD,
  SANS,
  TIGHTER,
} from "../theme";

/**
 * 6 — The proof.
 *
 * Their number, from /use-cases, verbatim: "108 production starters across
 * Next.js, Astro, and SvelteKit." The marks below run in the order their
 * pricing section lists the three kits (Astro, Next.js, SvelteKit), which is
 * also alphabetical and therefore doesn't imply a ranking.
 *
 * The figure counts up on the EXPO curve rather than linearly, so it
 * decelerates into its final value instead of ticking — a linear count-up is an
 * odometer, and it spends most of its duration on digits nobody is reading.
 * `tabular-nums` keeps the digit box from reflowing as the value climbs, which
 * is what otherwise makes a big counting number visibly twitch.
 *
 * NO "+" SUFFIX. It is banned repo-wide and it is also just weaker: 108 is a
 * real, specific, checkable number and "108+" reads as an estimate.
 *
 * Shortest dwell after the hook (62f). A number beat that outstays the moment
 * the number lands is dead air, and this one is followed immediately by the
 * CTA.
 */
export const CountScene: React.FC<{ dwell: number }> = ({ dwell }) => {
  const local = useCurrentFrame();
  /**
   * The count starts at frame 13, NOT frame 0, because that is the frame this
   * scene first becomes visible.
   *
   * `slideRise` holds the incoming plate off-screen until p=0.55 of a 26-frame
   * boundary, so nothing here is on screen before local frame ~14. Running the
   * count from frame 0 meant it had already reached 106 by the time anyone
   * could see it — the viewer got the last two digits of a climb whose whole
   * job is to be watched. A count-up that finishes behind its own transition is
   * strictly worse than no count-up at all, because it costs the same frames
   * and delivers a number that appears to twitch once.
   *
   * The expo curve is steep enough at the head that the first visible frame is
   * already in the twenties, so this never shows a bare "0" either.
   */
  const value = Math.round(countUp(local, 13, 108, 26));

  return (
    <Paper local={local} dwell={dwell} fieldOpacity={0.45}>
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          gap: 30,
          paddingLeft: PAD,
          paddingRight: PAD,
        }}
      >
        <span
          style={{
            fontFamily: SANS,
            fontSize: DISPLAY,
            fontWeight: 600,
            letterSpacing: TIGHTER,
            lineHeight: 1,
            color: INK,
            fontVariantNumeric: "tabular-nums",
            opacity: fadeIn(local, 13, 5),
          }}
        >
          {value}
        </span>

        <span
          style={{
            fontFamily: SANS,
            fontSize: BODY,
            fontWeight: 400,
            color: MUTED_FG,
            opacity: fadeIn(local, 28, 12),
            transform: `translateX(${travel(local, 28, -18, 10)}px)`,
          }}
        >
          production starters across
        </span>

        {/*
          The three kits, as their real marks. This is the one place the film
          can show what "across three frameworks" means without writing the
          word "framework" a second time.
        */}
        <div style={{ display: "flex", alignItems: "center", gap: 54, marginTop: 8 }}>
          {FRAMEWORKS.map((k, i) => {
            const at = 34 + stagger(i, 6, 0.8, 1, "fw");
            return (
              <div
                key={k}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  opacity: fadeIn(local, at, 10),
                  transform: `translateX(${travel(local, at, -22, 11)}px)`,
                }}
              >
                <img
                  src={PROVIDERS[k].src}
                  alt={PROVIDERS[k].label}
                  width={44}
                  height={44}
                  style={{ width: 44, height: 44, objectFit: "contain" }}
                />
                <span
                  style={{
                    fontFamily: SANS,
                    fontSize: BODY,
                    fontWeight: 500,
                    color: INK,
                    whiteSpace: "nowrap",
                  }}
                >
                  {PROVIDERS[k].label}
                </span>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </Paper>
  );
};
