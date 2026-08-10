"use client";

import { DotGrid, type DotGridProps } from "@paper-design/shaders-react";
import { useCallback, useState } from "react";
import {
  continueRender,
  delayRender,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ===========================================================================
// shader-dot-grid — a lattice of shapes, travelling on the Remotion frame.
//
// Paper's DotGrid is a *static* pattern: it has no time uniform and no `speed`,
// so wrapping it the way the other shader components are wrapped would give you
// a still image. What it does have is sub-pixel sizing, which is enough — this
// component moves the lattice itself and wraps that travel on the pattern's own
// period, so the motion is seamless in both directions and never accumulates.
//
// Why the wrap matters: the shader's `offsetX`/`offsetY` are bounded (-1 to 1).
// Scrolling a lattice by feeding raw elapsed time into them runs out of range
// within a few seconds and the pattern sticks. Travelling exactly one `gapX`
// reproduces the lattice pixel-for-pixel, so travel is reduced modulo the gap
// before it is converted — the offset stays tiny, the motion never ends, and
// every frame is a pure function of `frame` with no state between renders.
// ===========================================================================

export interface ShaderDotGridProps extends Omit<DotGridProps, "ref" | "fit"> {
  /** Time multiplier applied to the drift. Default `1`. */
  speed?: number;
  /** Travel in pixels per second. `0` holds the lattice still. */
  drift?: number;
  /**
   * Direction of travel in degrees — `0` right, `90` down. Under a non-zero
   * `rotation` the lattice and its travel turn together, so the angle stays
   * relative to the pattern rather than to the frame.
   */
  driftAngle?: number;
}

/**
 * Travel, reduced onto the lattice period and converted into the shader's
 * offset units. `drift` is quoted in the pattern's own pixels, so one `gapX`
 * of travel is exactly one cell at any zoom; the vertex shader divides the
 * folded-in offset by `scale`, which is why the conversion multiplies by it.
 */
const toOffset = (
  travel: number,
  gap: number,
  span: number,
  scale: number,
): number => {
  const period = Math.max(Math.abs(gap), 1e-6);
  const wrapped = ((travel % period) + period) % period;
  return (wrapped * scale) / span;
};

export function ShaderDotGrid({
  speed = 1,
  drift = 0,
  driftAngle = 0,
  colorBack = "#12121a",
  colorFill = "#33334a",
  colorStroke = "#33334a",
  size = 3,
  gapX = 32,
  gapY = 32,
  strokeWidth = 0,
  sizeRange = 0,
  opacityRange = 0,
  shape = "circle",
  scale = 1,
  // Placement, kept as a plain paper prop the drift accumulates on top of. A
  // lattice's cell centres land half a gap off the frame centre by
  // construction, so putting one anywhere exact is a static offset, not a
  // motion — and it has to survive the drift rather than be overwritten by it.
  offsetX = 0,
  offsetY = 0,
  className,
  style,
  ...rest
}: ShaderDotGridProps) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // The WebGL canvas paints on its own rAF, one tick behind React. Holding the
  // frame until it has actually painted is what keeps a render from capturing
  // the mount blank.
  const [handle] = useState(() => delayRender("shader-dot-grid"));
  const gate = useCallback(
    (element: HTMLDivElement | null) => {
      if (!element) return;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => continueRender(handle)),
      );
    },
    [handle],
  );

  const seconds = (frame / fps) * speed;
  const radians = (driftAngle * Math.PI) / 180;
  const travelX = drift * seconds * Math.cos(radians);
  const travelY = drift * seconds * Math.sin(radians);

  return (
    <div
      ref={gate}
      className={className}
      style={{ position: "absolute", inset: 0, ...style }}
    >
      <DotGrid
        colorBack={colorBack}
        colorFill={colorFill}
        colorStroke={colorStroke}
        size={size}
        gapX={gapX}
        gapY={gapY}
        strokeWidth={strokeWidth}
        sizeRange={sizeRange}
        opacityRange={opacityRange}
        shape={shape}
        // `none` is paper's own default for pattern shaders and the only fit
        // where an offset maps to a flat pixel count — `contain`/`cover`
        // rescale the pattern box and the wrap would drift out of period.
        fit="none"
        scale={scale}
        offsetX={offsetX - toOffset(travelX, gapX, width, scale)}
        offsetY={offsetY + toOffset(travelY, gapY, height, scale)}
        width={width}
        height={height}
        {...rest}
      />
    </div>
  );
}
