import React from "react";
import { AbsoluteFill, interpolate } from "remotion";

import { fadeIn, staggerRadial } from "./motion";
import { useBoundary } from "./transitions";
import { Cam, Grain } from "./type";
import { CLAMP, INV_BG, INV_SOFT, PAPER, SOFT } from "./theme";

/**
 * The background field.
 *
 * 45-degree dotted rules, which is the intersection of the only two textures
 * LaunchFast actually owns: the axis of the mark's speed streaks, and the
 * `border-dotted` hairline that every card and the site header are drawn with.
 * Neither is invented for the film. On a page that is otherwise pure white this
 * is the entire available vocabulary, and it turns out to be enough.
 *
 * The lines ignite outward from an origin on a radial stagger rather than
 * appearing together, so even the backdrop has an event in it.
 */
export const AxisField: React.FC<{
  local: number;
  at?: number;
  /** 0..1 across the frame — where the ignition starts */
  origin?: readonly [number, number];
  color?: string;
  /** perpendicular distance between rules, px */
  pitch?: number;
  opacity?: number;
  /** rules travel along their own axis by this many px over the scene */
  drift?: number;
}> = ({
  local,
  at = 0,
  origin = [0.78, 0.18],
  color = SOFT,
  pitch = 74,
  opacity = 1,
  drift = 0,
}) => {
  // the field is drawn on a square large enough that a 45deg rotation still
  // covers the 1920x1080 frame at every corner
  const span = 2400;
  const count = Math.ceil(span / pitch);
  const rules: React.ReactNode[] = [];

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    // project the rule's index and the origin into the same rotated space so
    // the ignition front is perpendicular to the rules
    const d = staggerRadial((t - origin[0]) * 26, (0.5 - origin[1]) * 12, 1.5, 1.1, "ax");
    rules.push(
      <div
        key={i}
        style={{
          position: "absolute",
          left: i * pitch,
          top: 0,
          width: 2,
          height: span,
          backgroundImage: `repeating-linear-gradient(180deg, ${color} 0 2px, transparent 2px 7px)`,
          opacity: fadeIn(local, at + d, 12) * (0.5 + 0.5 * (1 - Math.abs(t - 0.5) * 2)),
        }}
      />,
    );
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: span,
          height: span,
          // -45deg puts the rules parallel to the mark's streaks
          transform: `translate(-50%, -50%) rotate(-45deg) translateY(${drift}px)`,
          willChange: "transform",
        }}
      >
        {rules}
      </div>
    </AbsoluteFill>
  );
};

/**
 * ===========================================================================
 * The stages
 * ===========================================================================
 *
 * Every scene is TWO LAYERS, and the split is the whole point:
 *
 *   PLATE    the background — flat colour, the dotted axis field, the grain and
 *            the vignette. It NEVER MOVES. At a boundary it cross-fades.
 *   CONTENT  everything the scene is actually about. At a boundary it travels.
 *
 * A boundary hands both parts down through `useBoundary()` (see transitions.tsx
 * for the three-phase timing). Outside a boundary the context is identity, so a
 * scene rendered on its own behaves exactly as if none of this existed.
 *
 * Why the plate is pinned: translating it means a hard edge of flat colour
 * sweeps across the frame. Between two white scenes nobody notices; between the
 * white stages and the black week scene it is a 100%-contrast line moving over a
 * field of fine dotted rules, and it tears. Cross-fading a still plate has no
 * edge to tear, and it costs nothing on the four boundaries where both stages
 * are the same colour — there the plate simply appears not to change at all,
 * which is correct.
 *
 * Note the camera lives INSIDE the plate. It only ever pushes the background,
 * which is the standing rule (a slow scale over type is the classic Remotion
 * jitter), and keeping it here means a boundary's content transform and the
 * camera's push can never compose into one stack.
 */

const Stage: React.FC<{
  background: string;
  local: number;
  dwell: number;
  field: React.ReactNode;
  camAmount?: number;
  grain?: number;
  vignette?: number;
  children: React.ReactNode;
}> = ({ background, local, dwell, field, camAmount, grain, vignette, children }) => {
  const b = useBoundary();
  return (
    <AbsoluteFill>
      {/* PLATE — pinned. Only its opacity is ever touched. */}
      <AbsoluteFill style={{ background, opacity: b.plateOpacity }}>
        {field ? (
          <Cam local={local} dwell={dwell} depth={0} amount={camAmount}>
            {field}
          </Cam>
        ) : null}
        {vignette === undefined ? null : <PaperVignette amount={vignette} />}
        <Grain opacity={grain} />
      </AbsoluteFill>

      {/* CONTENT — travels. */}
      <AbsoluteFill
        style={{
          transform: b.contentTransform,
          opacity: b.contentOpacity,
          willChange: b.contentTransform ? "transform" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * The paper stage. Every light scene is built on this, so the gutter, the grain
 * and the camera's depth split stay identical across the film — a scene that
 * quietly uses a different camera amount reads as a different film.
 */
export const Paper: React.FC<{
  local: number;
  dwell: number;
  field?: boolean;
  fieldAt?: number;
  fieldOpacity?: number;
  /**
   * Override the camera's push. Raise it for a scene whose content is a single
   * static element — with nothing else moving, the default 3.2% is below the
   * threshold where a backdrop reads as alive at all, and the shot sits dead.
   */
  camAmount?: number;
  children: React.ReactNode;
}> = ({
  local,
  dwell,
  field = true,
  fieldAt = 0,
  fieldOpacity = 1,
  camAmount,
  children,
}) => (
  <Stage
    background={PAPER}
    local={local}
    dwell={dwell}
    camAmount={camAmount}
    vignette={0.045}
    field={
      field ? <AxisField local={local} at={fieldAt} opacity={fieldOpacity} /> : null
    }
  >
    {children}
  </Stage>
);

/**
 * The inverted stage — used by exactly one scene.
 *
 * Its ink is `#000000` rather than the site's `#0a0a0a` foreground, because the
 * black here is not "the page, darkened": it is the mark's own disc scaled up
 * until it fills the frame. Against the paper stage either side of it that is
 * the widest contrast the brand owns, which is also precisely why this plate
 * must cross-fade rather than slide.
 */
export const Dark: React.FC<{
  local: number;
  dwell: number;
  field?: boolean;
  children: React.ReactNode;
}> = ({ local, dwell, field = true, children }) => (
  <Stage
    background={INV_BG}
    local={local}
    dwell={dwell}
    grain={0.05}
    field={
      field ? <AxisField local={local} color={INV_SOFT} pitch={74} /> : null
    }
  >
    {children}
  </Stage>
);

/**
 * A vignette that only ever darkens the corners of the paper stage by a couple
 * of percent. Not a mood effect — a 1920x1080 field of flat #ffffff reads as
 * blown-out on a bright display, and two percent at the edges gives the frame
 * an edge without tinting it.
 */
export const PaperVignette: React.FC<{ amount?: number }> = ({ amount = 0.045 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(120% 120% at 50% 42%, transparent 40%, rgba(10,10,10,${amount}) 100%)`,
      pointerEvents: "none",
    }}
  />
);

/** the held-then-released reveal used by the mark and the big number */
export const holdScale = (local: number, at: number, from = 1.05): number =>
  interpolate(local, [at, at + 30], [from, 1], { ...CLAMP });
