import React from "react";
import { Easing, interpolate } from "remotion";

import { BEATS } from "./beats";
import {
  CHAT_W,
  DIVE_SCALE,
  DIVIDER_W,
  RAIL_W,
  TITLEBAR_H,
  WIN_H,
  WIN_W,
  previewStageRectVertical,
} from "./chrome";
import { clampOpts } from "./theme";

/**
 * The film's one camera.
 *
 * There are no transitions in this cut. The nine scenes are consecutive beats,
 * but the picture is continuous throughout: a single rig on the ABSOLUTE frame,
 * never reset at a boundary. The only event that resembles a boundary is the
 * dive, and the dive is a camera move.
 *
 * Three parameters: a scale, and an origin in window coordinates that the
 * camera centres the frame on.
 */

/** Where the camera looks during the held first half — the chat pane's centre. */
const CHAT_CENTRE = {
  x: RAIL_W + DIVIDER_W + CHAT_W / 2, // 497
  y: TITLEBAR_H + (WIN_H - TITLEBAR_H) / 2, // 336
};

const WINDOW_CENTRE = { x: WIN_W / 2, y: WIN_H / 2 };

const stageCentre = () => {
  const r = previewStageRectVertical();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
};

/** Held zoom: the 520px chat pane at 988px in a 1080 frame, UI type at ~23px. */
const HOLD_SCALE = 1.9;
/** Landed zoom: the whole 1160x628 window at 1044x565, 18px margin either side. */
const LAND_SCALE = 0.9;

// Large travel moves use ease-in-out — gather, accelerate, brake — so velocity
// is zero at every joint and the take never judders. Springs are for elements.
const EASE = Easing.inOut(Easing.cubic);

export type CameraState = { scale: number; x: number; y: number };

export const cameraAt = (frame: number): CameraState => {
  // Widen: 1.9x on the chat pane -> 0.9x on the whole window.
  const widen = interpolate(
    frame,
    [BEATS.compile, BEATS.live],
    [0, 1],
    { ...clampOpts, easing: EASE },
  );

  // Dive: 0.9x on the window -> 3.75x on the preview stage. The small
  // overshoot past the exact fit keeps the stage's rounded corner from
  // leaving a border seam in the last percent of the zoom.
  const dive = interpolate(
    frame,
    [BEATS.dive, BEATS.landed - 4],
    [0, 1],
    { ...clampOpts, easing: EASE },
  );
  const overshoot = interpolate(
    frame,
    [BEATS.landed - 18, BEATS.landed - 4],
    [1.008, 1],
    { ...clampOpts, easing: Easing.out(Easing.quad) },
  );

  const held = interpolate(widen, [0, 1], [HOLD_SCALE, LAND_SCALE]);
  const scale = interpolate(dive, [0, 1], [held, DIVE_SCALE * overshoot]);

  const target = stageCentre();
  const x = interpolate(
    dive,
    [0, 1],
    [interpolate(widen, [0, 1], [CHAT_CENTRE.x, WINDOW_CENTRE.x]), target.x],
  );
  const y = interpolate(
    dive,
    [0, 1],
    [interpolate(widen, [0, 1], [CHAT_CENTRE.y, WINDOW_CENTRE.y]), target.y],
  );

  return { scale, x, y };
};

/**
 * Applies a camera state to the window layer.
 *
 * `willChange: transform` is required, not decorative: text inside a
 * continuously-animated scale wrapper trembles otherwise — a coherent 1px row
 * snap plus a finer per-glyph sub-pixel wave. It pairs with rendering at
 * --scale=2. Do NOT also add rotate(0.05deg); stacked with will-change it is
 * harmful rather than helpful.
 */
export const Camera: React.FC<{
  state: CameraState;
  frameW: number;
  frameH: number;
  children: React.ReactNode;
}> = ({ state, frameW, frameH, children }) => (
  <div
    style={{
      height: WIN_H,
      left: frameW / 2 - state.x * state.scale,
      position: "absolute",
      top: frameH / 2 - state.y * state.scale,
      transform: `scale(${state.scale})`,
      transformOrigin: "0 0",
      width: WIN_W,
      willChange: "transform",
    }}
  >
    {children}
  </div>
);
