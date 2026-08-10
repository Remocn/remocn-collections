import React from "react";
import { AbsoluteFill, Sequence, Series } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";

import { displacement } from "./components/remocn/displacement";
import { emberBurn } from "./components/remocn/ember-burn";
import { glitchCut } from "./components/remocn/glitch-cut";
import { gridWave } from "./components/remocn/grid-wave";
import { particleDissolve } from "./components/remocn/particle-dissolve";
import { SANS_VAR } from "./fonts";
import { type HudEntry, Hud } from "./hud";
import {
  FILTER_STATION_FRAMES,
  FilterStation,
  STATIONS,
  STATION_STARTS,
} from "./scenes/filter-station";
import { InstallScene } from "./scenes/install";
import { OutroScene } from "./scenes/outro";
import { PIXEL_FRAMES, PixelScene } from "./scenes/pixel";
import { Shot } from "./shot";
import { LIME, OBSIDIAN } from "./theme";

// ===========================================================================
// html-in-canvas — the remocn release cut. 30fps, 1920×1080.
//
// Sixteen components, one idea: an output pixel is allowed to come from
// somewhere else. The film is that idea at two scales and nothing else.
//
//   I    one pixel      a lit cell, caged by CSS, then reading from a
//                       coordinate it could not have reached
//   II   one picture    the same read at scale, and five ways to tear the
//                       frame apart with it
//   III  ten hands      the treatment held over a scene instead of a cut —
//                       a descent, and then everything switches off and the
//                       picture is untouched
//   IV   the end        the count, the command, the lockup, and the tube
//                       collapsing back to the single dot the film opened on
//
// The bookend is load-bearing: `tv-power-off` ends on a phosphor dot at the
// centre of the frame, which is the pixel from Act I, so the last frame of the
// film is its first frame with the power cut. That is why the phosphor is
// tinted toward the accent rather than left the default blue-white.
//
// These constants are the only source of truth for timing — SCRIPT.md drifts,
// this does not.
// ===========================================================================

// --- Acts I + II ------------------------------------------------------------
// Only `duration − in − out` is screen time, so every dwell below is budgeted
// against the boundaries on either side of it.
const T_GRID = 36; //       the lattice IS a grid — it lifts into the picture
const T_GLITCH = 12; //     8–14f is where tearing reads as an artifact
const T_EMBER = 40; //      under ~24f a burn is a smear
const T_PARTICLE = 36;
const T_DISPLACE = 18;

const S_PIXEL = PIXEL_FRAMES;
const S_PICTURE = 110; //   clean 62
const S_TEAR = 84; //       clean 32
const S_BURN = 108; //      clean 32
const S_GRIND = 100; //     clean 46
const S_SHEAR = 150; //     clean 132 — carries the act's payoff swap

const LEAD = 18; //         so an incoming scene is already a picture when the
//                          boundary starts working on it

const AB_SEQ = [S_PIXEL, S_PICTURE, S_TEAR, S_BURN, S_GRIND, S_SHEAR];
const AB_TRANS = [T_GRID, T_GLITCH, T_EMBER, T_PARTICLE, T_DISPLACE];

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

const ACT_AB = sum(AB_SEQ) - sum(AB_TRANS);

// Absolute frame each Act I/II scene starts on. A TransitionSeries overlaps its
// boundaries, so scene n starts at the durations before it minus the
// transitions before it — computed here rather than guessed, because the shot's
// timecode and the HUD both read the film's clock, not a local one.
const AB_STARTS = AB_SEQ.map(
  (_, i) => sum(AB_SEQ.slice(0, i)) - sum(AB_TRANS.slice(0, i)),
);

// --- Act III ----------------------------------------------------------------
const ACT_C = FILTER_STATION_FRAMES;

// --- Act IV -----------------------------------------------------------------
const S_INSTALL = 108;
const S_OUTRO = 196;

const ACT_C_START = ACT_AB;
const ACT_D_START = ACT_AB + ACT_C;

export const MAIN_DURATION = ACT_AB + ACT_C + S_INSTALL + S_OUTRO;

// The caption track. Each slug appears the frame its boundary starts, so you
// read the name while the effect is still on screen, and it holds through the
// scene it landed on as that scene's credit. Act I credits the new shader the
// lattice is built on; the clean beat that closes Act III credits nothing,
// because nothing is running.
const HUD_ENTRIES: HudEntry[] = [
  // Act I carries no credit. The opening is one lit cell and the number under
  // it, and a caption in the corner is a second thing to read at the exact
  // moment the film needs the eye in the middle of the frame.
  { at: AB_STARTS[1], category: "transitions", name: "grid-wave" },
  { at: AB_STARTS[2], category: "transitions", name: "glitch-cut" },
  { at: AB_STARTS[3], category: "transitions", name: "ember-burn" },
  { at: AB_STARTS[4], category: "transitions", name: "particle-dissolve" },
  { at: AB_STARTS[5], category: "transitions", name: "displacement" },
  ...STATIONS.map((station, i) => ({
    at: ACT_C_START + STATION_STARTS[i],
    category: station.name ? "filters" : "",
    name: station.name,
  })),
  // The track ends where the montage does. Act IV is the count, the command
  // and the lockup — the brand moment — and the tube giving up is the film
  // signing off, not another component being credited. A caption in the
  // corner there is a second thing to read at the one moment there should
  // only be one.
  { at: ACT_D_START, category: "", name: "" },
];

export const Main: React.FC = () => (
  <AbsoluteFill
    style={
      {
        backgroundColor: OBSIDIAN,
        // The remocn typography components read this off the composition root.
        "--font-geist-sans": SANS_VAR,
      } as React.CSSProperties
    }
  >
    <Series>
      {/* ---- Acts I + II — the pixel, then the picture it scales into ---- */}
      <Series.Sequence durationInFrames={ACT_AB}>
        <TransitionSeries>
          <TransitionSeries.Sequence durationInFrames={S_PIXEL}>
            <PixelScene />
          </TransitionSeries.Sequence>

          {/* The lattice is already a grid of cells. `grid-wave` raises the
              frame into exactly that grid and sets it back down carrying the
              next scene — so the pixel field does not cut to the picture, it
              stands up and becomes it. */}
          <TransitionSeries.Transition
            presentation={gridWave({ tileSize: 88, lift: 1, tint: LIME })}
            timing={linearTiming({ durationInFrames: T_GRID })}
          />

          <TransitionSeries.Sequence durationInFrames={S_PICTURE}>
            <Shot
              headline="Do it for every pixel."
              sub="That is a picture."
              clockOffset={AB_STARTS[1]}
              lead={LEAD}
            />
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition
            presentation={glitchCut({ intensity: 1, slices: 26, rgbSplit: 1.1 })}
            timing={linearTiming({ durationInFrames: T_GLITCH })}
          />

          <TransitionSeries.Sequence durationInFrames={S_TEAR}>
            <Shot headline="Tear it." clockOffset={AB_STARTS[2]} lead={LEAD} />
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition
            presentation={emberBurn({
              patches: 5,
              contentBias: 1,
              heat: 1,
              glowColor: LIME,
              emberAmount: 1,
            })}
            timing={linearTiming({ durationInFrames: T_EMBER })}
          />

          <TransitionSeries.Sequence durationInFrames={S_BURN}>
            <Shot headline="Burn it." clockOffset={AB_STARTS[3]} lead={LEAD} />
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition
            presentation={particleDissolve({
              particleSize: 3,
              scatter: 1,
              aberration: 1,
            })}
            timing={linearTiming({ durationInFrames: T_PARTICLE })}
          />

          <TransitionSeries.Sequence durationInFrames={S_GRIND}>
            <Shot
              headline="Grind it to dust."
              clockOffset={AB_STARTS[4]}
              lead={LEAD}
            />
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition
            presentation={displacement({ grid: 9, shift: 1, aberration: 1 })}
            timing={linearTiming({ durationInFrames: T_DISPLACE })}
          />

          {/* The act's payoff, landed without a cut on a shot that does not
              move — five boundaries tore this frame apart and none of them
              put anything on it. */}
          <TransitionSeries.Sequence durationInFrames={S_SHEAR}>
            <Shot
              headline="Shear it out of register."
              swapAt={62}
              swapTo="None of it was drawn on top."
              clockOffset={AB_STARTS[5]}
              lead={LEAD}
            />
          </TransitionSeries.Sequence>
        </TransitionSeries>
      </Series.Sequence>

      {/* ---- Act III — ten hands on one picture, entered without a cut ---- */}
      <Series.Sequence durationInFrames={ACT_C}>
        <FilterStation clockOffset={ACT_C_START} />
      </Series.Sequence>

      {/* ---- Act IV — the count, the command, the lockup, the power cut --- */}
      <Series.Sequence durationInFrames={S_INSTALL}>
        <InstallScene />
      </Series.Sequence>
      <Series.Sequence durationInFrames={S_OUTRO}>
        <OutroScene />
      </Series.Sequence>
    </Series>

    {/* The caption track sits above every treatment — it is the one thing in
        the film that is never material. It runs only while there is something
        to name, and is gone for the whole of Act IV. */}
    <Sequence durationInFrames={ACT_D_START} layout="none">
      <Hud entries={HUD_ENTRIES} fadeOutAt={ACT_D_START - 14} />
    </Sequence>
  </AbsoluteFill>
);
