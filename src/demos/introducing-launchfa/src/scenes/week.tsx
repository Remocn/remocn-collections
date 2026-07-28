import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

import { EXPO, FADE, fadeIn, stagger, travel } from "../motion";
import { Dark } from "../stage";
import {
  BODY,
  CAPTION,
  CLAMP,
  H3,
  INV_FG,
  INV_MUTED_FG,
  INV_SOFT,
  PAD,
  R_MD,
  SANS,
} from "../theme";
import { TwoTone } from "../type";

/**
 * 4 — The lost week. The film's one black scene.
 *
 * Their subheadline, verbatim, is the whole beat:
 *
 *   "Every new project starts the same way: wire up login, billing, email, and
 *    deploy, and lose a week before you write product code."
 *
 * so the bar's four blocks are their four nouns, in their order, and the empty
 * tail is their last clause.
 *
 * TWO THINGS ABOUT THE CONSTRUCTION:
 *
 * 1. The structure — the bar outline and the copy — is FULLY PRESENT ON FRAME
 *    ZERO, with no entrance at all. This scene arrives as a dark plate sliding
 *    DOWN over the light one, and a plate carries whatever is printed on it: an
 *    empty plate that fills itself in after landing reads as two separate
 *    events where there should be one. What animates here is what CHANGES
 *    during the shot — the week filling up — not what is in it.
 *
 *    `FILL_AT` is 16 for the same reason: `slideRise` holds the incoming plate
 *    off-frame until 55% of a 22-frame boundary, so nothing here is visible
 *    before local frame ~12, and a fill that starts at 8 spends half its
 *    animation where it cannot be seen.
 *
 * 2. The labels ACCUMULATE — each arrives with its block and stays. See the
 *    long note on the label track below for why replacing them one at a time
 *    was wrong.
 */

const BLOCKS = ["Login", "Billing", "Email", "Deploy"] as const;

/** the glue work eats this much of the week; the rest never gets written */
const GLUE_END = 72;
const BAR_W = 1440;
const BAR_H = 62;

const FILL_AT = 16;
const FILL_BASE = 9;
const FILL_LEN = 9;

const blockAt = (i: number): number => FILL_AT + stagger(i, FILL_BASE, 0.8, 0.9, "wk");

export const WeekScene: React.FC<{ dwell: number }> = ({ dwell }) => {
  const local = useCurrentFrame();

  return (
    <Dark local={local} dwell={dwell}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          paddingLeft: PAD,
          paddingRight: PAD,
          gap: 78,
        }}
      >
        <TwoTone
          lead="Every new project starts the same way:"
          rest="lose a week before you write product code."
          at={0}
          local={local}
          size={H3}
          width={1180}
          leadColor={INV_FG}
          restColor={INV_MUTED_FG}
          weight={400}
          seed="wk"
        />

        <div style={{ position: "relative", width: BAR_W }}>
          {/*
            THE LABELS STAY. Each one arrives with its block and then holds for
            the rest of the shot.

            The first version replaced them one at a time — each label faded out
            as the next arrived — on the theory that four labels standing in a
            row is a bulleted list wearing a costume. In motion that reasoning is
            backwards: a label that leaves while its own block is still sitting
            there, filled, orphans the block, and the viewer spends the rest of
            the shot looking at four identical grey rectangles with a single
            caption floating over the last one. Worse, the disappearances read as
            the frame losing information rather than gaining it, which is exactly
            the wrong feeling for a bar that is supposed to be filling up.

            Accumulating them makes the bar a record of the week rather than a
            ticker — by the end you can see the whole week's worth of glue work
            at once, next to the empty part where the product was supposed to go.
            That comparison is the entire point of the scene, and it only exists
            if all four are still on screen.
          */}
          <div style={{ position: "relative", height: 52 }}>
            {BLOCKS.map((label, i) => {
              const at = blockAt(i);
              const opacity = fadeIn(local, at - 2, 7);
              if (opacity <= 0.001) return null;
              const left = ((i + 0.5) / BLOCKS.length) * GLUE_END;
              return (
                <span
                  key={label}
                  style={{
                    position: "absolute",
                    left: `${left}%`,
                    bottom: 8,
                    transform: `translateX(calc(-50% + ${travel(local, at - 2, -18, 9)}px))`,
                    fontFamily: SANS,
                    fontSize: BODY,
                    fontWeight: 500,
                    color: INV_FG,
                    opacity,
                    whiteSpace: "nowrap",
                  }}
                >
                  {label}
                </span>
              );
            })}
          </div>

          {/* the week itself */}
          <div
            style={{
              position: "relative",
              width: BAR_W,
              height: BAR_H,
              borderRadius: R_MD,
              border: `2px dotted ${INV_SOFT}`,
              overflow: "hidden",
            }}
          >
            {BLOCKS.map((label, i) => {
              const at = blockAt(i);
              const w = GLUE_END / BLOCKS.length;
              // each block wipes in from its own left edge — the week is being
              // consumed left to right, so nothing may fade in place
              const t = interpolate(local, [at, at + FILL_LEN], [0, 1], {
                ...CLAMP,
                easing: EXPO,
              });
              return (
                <div
                  key={label}
                  style={{
                    position: "absolute",
                    left: `${i * w}%`,
                    top: 0,
                    bottom: 0,
                    width: `${w}%`,
                    background: "#3a3a3a",
                    borderRight: `2px solid #000`,
                    transform: `scaleX(${t})`,
                    transformOrigin: "0% 50%",
                  }}
                />
              );
            })}

            {/* the part of the week that was supposed to be the product */}
            <div
              style={{
                position: "absolute",
                left: `${GLUE_END}%`,
                top: 0,
                bottom: 0,
                right: 0,
                borderLeft: `2px dotted ${INV_SOFT}`,
              }}
            />
          </div>

          <div style={{ position: "relative", height: 44, marginTop: 14 }}>
            <span
              style={{
                position: "absolute",
                left: `${GLUE_END + (100 - GLUE_END) / 2}%`,
                transform: `translateX(calc(-50% + ${travel(local, 50, -14, 8)}px))`,
                fontFamily: SANS,
                fontSize: CAPTION,
                fontWeight: 400,
                color: INV_MUTED_FG,
                opacity: interpolate(local, [50, 62], [0, 1], {
                  ...CLAMP,
                  easing: FADE,
                }),
                whiteSpace: "nowrap",
              }}
            >
              product code
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </Dark>
  );
};
