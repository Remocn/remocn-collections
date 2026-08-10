import React from "react";
import { AbsoluteFill, Series, interpolate, useCurrentFrame } from "remotion";

import { CONSOLE_FRAMES, filmState } from "./beats";
import { PixelateRegion } from "./components/remocn/pixelate-region";
import { Console } from "./console";
import { MONO, SANS_VAR } from "./fonts";
import type { Rect } from "./layout";
import { Popover } from "./popover";
import { INSTALL_FRAMES, InstallScene } from "./scenes/install";
import { OUTRO_FRAMES, OutroScene } from "./scenes/outro";
import { FAINT, LIME, OBSIDIAN, clampOpts } from "./theme";

// ===========================================================================
// pixelate-region — why you can record the real thing.
//
// 1920×1080, 30fps, 27.7 seconds, and not one cut in it.
//
// THE FIND: the component's argument is a RECTANGLE, so the film gives the
// rectangle a body and then does the only three things anyone actually does
// with this component, in order and without ever leaving the shot:
//
//     select the rectangle  →  write the component  →  the secret is gone
//
// Everything happens to a single API keys page, held edge to edge for the
// whole running time. That is not a stylistic choice: the thing being claimed
// is "the rest of the frame is untouched", and a film that cuts away cannot
// show it. So it never cuts away — the console keeps playing under the install
// command and under the lockup, still covered, still sharp everywhere else,
// and the last frame of the film is its first frame with one rect on it.
//
// The numbers in the code the popover types come from `keyRect()` and
// `emailRect()` — the same expressions the console draws the row and the email
// with. That is the component's one real failure mode refused at the source: a
// rect typed by hand against a layout still renders a convincing mosaic after
// the layout moves, which is the worst way for a redaction to fail, because it
// looks exactly like a working one.
//
// The layer order is the whole composite:
//
//   1  the console, wrapped in `PixelateRegion` only once there is something
//      to cover — an empty `regions` array would leave a full-frame WebGL
//      no-op alive over the scene, which is how you lose a shader silently
//   2  the marquee: the rectangle as an object you can watch being dragged
//   3  the popover: the film's only voice, anchored to the rect it is about
//   4  the recording HUD, so the frame is legibly a frame of video
// ===========================================================================

export const MAIN_DURATION = CONSOLE_FRAMES + INSTALL_FRAMES + OUTRO_FRAMES;

/** `LIME` at an alpha, written as a colour rather than as `opacity`.
 *
 *  Deliberate: `opacity < 1` opens a stacking context, and a stacking context
 *  over a WebGL layer is how the shader — and everything painted before it —
 *  drops out of the composite under headless ANGLE, with nothing thrown and
 *  nothing logged. The marquee sits directly above the filter's output canvas,
 *  so it fades in its own channel. */
const limeA = (a: number) => `rgba(195,232,141,${a.toFixed(3)})`;

const Marquee: React.FC<{ rect: Rect; alpha: number }> = ({ rect, alpha }) => {
  if (alpha <= 0.004) return null;
  const stroke = limeA(alpha);
  return (
    <div
      style={{
        position: "absolute",
        left: rect.x,
        top: rect.y,
        width: rect.width,
        height: rect.height,
        border: `1px solid ${stroke}`,
      }}
    >
      {[
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ].map(([hx, hy]) => (
        <div
          key={`${hx}-${hy}`}
          style={{
            position: "absolute",
            left: hx ? rect.width - 4 : -4,
            top: hy ? rect.height - 4 : -4,
            width: 8,
            height: 8,
            background: stroke,
          }}
        />
      ))}
    </div>
  );
};

/** A frame count as an edit-suite timecode, so the frame is a real place. */
const timecode = (frame: number): string => {
  const total = frame + 30 * 41 + 12;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `00:${pad(Math.floor(total / 1800) % 60)}:${pad(
    Math.floor(total / 30) % 60,
  )}:${pad(total % 30)}`;
};

/**
 * The one piece of film chrome. It exists to say that what you are looking at
 * is a recording with a clock running, not a screenshot somebody could have
 * fixed afterwards — which is the entire premise, and is otherwise something
 * the film would have to claim in words.
 */
const Hud: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        // Bottom right: the one corner of this console that stays empty at
        // every frame. Bottom left is the rail's usage meter.
        position: "absolute",
        right: 44,
        bottom: 38,
        display: "flex",
        alignItems: "center",
        gap: 12,
        opacity: interpolate(frame, [6, 22], [0, 1], clampOpts),
      }}
    >
      <div style={{ width: 9, height: 9, borderRadius: 9, background: LIME }} />
      <span style={{ fontFamily: MONO, fontSize: 17, color: FAINT }}>
        demo-take-3.mov
      </span>
      <span
        style={{
          fontFamily: MONO,
          fontSize: 17,
          color: FAINT,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {timecode(frame)}
      </span>
    </div>
  );
};

const ConsoleFilm: React.FC = () => {
  const state = filmState(useCurrentFrame());

  // One element, mounted once per branch. The console is a pure function of
  // the frame, so the branch flipping remounts it with no visible state to
  // lose — but it must stay a single `AbsoluteFill`, because that is what
  // `captureElementImage` is handed, and a bare `inset: 0` div inside an
  // html-in-canvas subtree measures 0×0 and captures as nothing.
  const scene = <Console />;

  return (
    <AbsoluteFill style={{ display: "block" }}>
      {state.regions.length > 0 ? (
        <PixelateRegion regions={state.regions} cellSize={state.cellSize}>
          {scene}
        </PixelateRegion>
      ) : (
        scene
      )}

      {state.marquees.map((m, i) => (
        <Marquee key={`${m.rect.x}-${m.rect.y}-${i}`} rect={m.rect} alpha={m.alpha} />
      ))}

      <Popover card={state.card} />
      <Hud />
    </AbsoluteFill>
  );
};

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
      {/* The whole demonstration, in one unbroken take. */}
      <Series.Sequence durationInFrames={CONSOLE_FRAMES}>
        <ConsoleFilm />
      </Series.Sequence>
      {/* Then the house ending: the count and the command on a bare stage,
          and the lockup. The one cut in the film is the one that says the
          demonstration is over. */}
      <Series.Sequence durationInFrames={INSTALL_FRAMES}>
        <InstallScene />
      </Series.Sequence>
      <Series.Sequence durationInFrames={OUTRO_FRAMES}>
        <OutroScene />
      </Series.Sequence>
    </Series>
  </AbsoluteFill>
);
