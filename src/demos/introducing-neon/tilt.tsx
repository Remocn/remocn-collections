import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";

import { CLAMP } from "./theme";

/**
 * ===========================================================================
 * The tilt rig — depth without the jitter
 * ===========================================================================
 *
 * The problem this solves: taking the camera off the content killed the text
 * jitter, but it also left the still scenes genuinely static. A 2D scale is
 * the obvious way to put the life back and it is the exact thing that caused
 * the artifact, so it cannot come back.
 *
 * A 3D transform can, and for a mechanical reason rather than a stylistic one.
 *
 * WHY THIS DOES NOT JITTER
 * A 2D `scale` on text leaves the element in the normal paint path: every
 * frame the glyphs are re-rasterised at a new size and each one snaps to a
 * whole device pixel, so a slow push makes them hold for several frames and
 * then click. Applying a 3D transform (`rotateY`, `translateZ`, anything that
 * needs `perspective`) forces the browser to promote the element to its own
 * compositor layer. The glyphs are rasterised ONCE into a texture, and every
 * subsequent frame resamples that texture bilinearly. Sub-pixel motion then
 * produces a sub-pixel *shade* change instead of a whole-pixel jump — which is
 * precisely why TEXT-JITTER.md says geometry glides while type trembles: this
 * turns the type into geometry.
 *
 * It is the same trick the file endorses under "a continuous zoom over static
 * text" — `will-change: transform` on the animated wrapper — except a 3D
 * transform gets the promotion for free and unambiguously.
 *
 * THE COST, AND WHY IT IS ACCEPTABLE HERE
 * A resampled texture is softer than freshly-rasterised type. The file
 * measures this (20-80% edge 1.7px -> 2.1px at 1x) and notes it is "largely
 * recovered by rendering at --scale=2", which is how this cut is rendered. The
 * tilt is also deliberately shallow: it decelerates to well under a degree, so
 * the frame the viewer actually reads is very nearly flat-on.
 *
 * WHY IT IS BETTER THAN A ZOOM, NOT JUST SAFER
 * A push scales everything by the same factor, which is why it reads as a
 * lens move and not as space. Under one perspective, children at different
 * `translateZ` sweep through different arcs from the same rotation — the chart
 * travels visibly further than the heading behind it. That is real parallax
 * from a single transform, and it is what makes a flat layout read as a scene
 * with depth rather than a slide being zoomed.
 */

/** a keyframe: [frame, value] */
export type KF = [number, number];

/**
 * Piecewise interpolation over keyframes with one easing per segment. Lets a
 * scene author a camera ARC — hold, then turn, then move in — instead of a
 * single from/to, which is what a three-act shot needs.
 */
export const arc = (
  local: number,
  points: KF[],
  easing: (t: number) => number = Easing.bezier(0.4, 0, 0.2, 1),
): number => {
  if (points.length === 0) return 0;
  if (local <= points[0][0]) return points[0][1];
  const last = points[points.length - 1];
  if (local >= last[0]) return last[1];
  for (let i = 0; i < points.length - 1; i++) {
    const [f0, v0] = points[i];
    const [f1, v1] = points[i + 1];
    if (local >= f0 && local <= f1) {
      if (f1 === f0) return v1;
      return interpolate(local, [f0, f1], [v0, v1], { ...CLAMP, easing });
    }
  }
  return last[1];
};

export type TiltProps = {
  local: number;
  /** yaw arc in degrees; positive swings the right edge away */
  yaw: KF[];
  /** pitch arc in degrees; negative lifts the top edge toward the viewer */
  pitch: KF[];
  /**
   * The DOLLY: camera travel along the view axis, in px. Positive moves the
   * camera IN. This is a `translateZ` on the rig, never a `scale` — inside a
   * perspective context the layer stays promoted, so the move is a texture
   * transform and not a per-frame re-raster of every glyph.
   */
  dolly?: KF[];
  /** the TRUCK: lateral/vertical camera offset in px, to aim the dolly */
  truckX?: KF[];
  truckY?: KF[];
  perspective?: number;
  easing?: (t: number) => number;
  children: React.ReactNode;
  style?: React.CSSProperties;
};

/**
 * The rig. Note there is deliberately NO `filter` anywhere on this element or
 * its ancestors: a filter forces the subtree to be flattened and silently
 * kills `preserve-3d`, which collapses every child onto one plane and throws
 * away the parallax. Vignettes and grain belong outside the rig.
 */
export const Tilt: React.FC<TiltProps> = ({
  local,
  yaw,
  pitch,
  dolly = [[0, 0]],
  truckX = [[0, 0]],
  truckY = [[0, 0]],
  perspective = 1150,
  easing = Easing.bezier(0.4, 0, 0.2, 1),
  children,
  style,
}) => {
  const ry = arc(local, yaw, easing);
  const rx = arc(local, pitch, easing);
  const z = arc(local, dolly, easing);
  const tx = arc(local, truckX, easing);
  const ty = arc(local, truckY, easing);

  return (
    <AbsoluteFill style={{ perspective, perspectiveOrigin: "50% 46%", ...style }}>
      <AbsoluteFill
        style={{
          transformStyle: "preserve-3d",
          /**
           * Order matters. The truck is applied FIRST so it moves the subject
           * into the centre of the frame in the plane's own space, then the
           * rotation happens about that recentred origin, then the dolly runs
           * along the view axis. Putting translateZ before the rotation would
           * make the rotation orbit the camera instead of turning the plane.
           */
          transform: `translateZ(${z.toFixed(2)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px)`,
          willChange: "transform",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * A depth plane inside a `Tilt`. `z` is in px along the view axis: positive is
 * toward the viewer. Because the parent carries the perspective, two planes a
 * hundred px apart sweep through visibly different arcs under the same
 * rotation, which is the whole point.
 *
 * `translateZ` also changes apparent size, so each plane is counter-scaled
 * back to its designed size — the depth shows up as parallax and as edge
 * geometry, never as the layout silently resizing itself.
 */
export const Plane: React.FC<{
  z?: number;
  perspective?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ z = 0, perspective = 1150, children, style }) => {
  // a plane at distance z appears (P)/(P - z) times bigger; undo exactly that
  const counter = (perspective - z) / perspective;
  return (
    <AbsoluteFill
      style={{
        transformStyle: "preserve-3d",
        transform: `translateZ(${z}px) scale(${counter.toFixed(4)})`,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * The lighting cue that sells the rotation.
 *
 * A tilt with no shading reads as a skew, because nothing tells the eye the
 * surface has a normal. A wide, very soft sheen whose centre tracks the yaw
 * makes the plane read as a lit surface turning under a fixed light. It is
 * deliberately weak — you should not be able to point at it.
 */
export const TiltSheen: React.FC<{
  local: number;
  /** the SAME yaw arc the rig is given, so the light tracks the real angle */
  yaw: KF[];
  /** degrees that map to the full sweep of the highlight */
  span?: number;
  strength?: number;
  /** light on a dark stage, or a shadow on a light one */
  tone?: "light" | "dark";
}> = ({ local, yaw: yawArc, span = 12, strength = 0.07, tone = "light" }) => {
  const yaw = arc(local, yawArc);
  // the highlight sits opposite the edge that has swung away
  const x = 50 - (yaw / span) * 30;
  const colour =
    tone === "light" ? "255,255,255" : "0,0,0";
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background: `radial-gradient(58% 72% at ${x.toFixed(1)}% 38%, rgba(${colour},${strength}) 0%, rgba(${colour},0) 62%)`,
      }}
    />
  );
};
