/**
 * The field, mounted once for the whole film.
 *
 * There is exactly ONE of these in the cut. It is never unmounted, never
 * remounted, never cross-faded against a second copy — every beat reaches the
 * same canvas by handing it different settings. That is the mechanical reason
 * the film has no visible scene boundaries: there is nothing to boundary.
 */

import { useLayoutEffect, useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

import { drawRibbonFrame, type RibbonSettings } from "./ribbon";

export type RibbonFieldProps = {
  /** Anything from `RibbonSettings`; the rest comes from their defaults. */
  settings?: Partial<RibbonSettings>;
  /** 0..1 line-by-line draw-on. 1 = fully drawn. */
  reveal?: number;
  /**
   * Seconds added to the field's clock.
   *
   * The field's time is absolute film time, so the weave never restarts and
   * never jumps — a beat that reset it to zero would read as a cut even with
   * nothing else moving.
   */
  timeOffset?: number;
  width: number;
  height: number;
  style?: React.CSSProperties;
};

export const RibbonField: React.FC<RibbonFieldProps> = ({
  settings,
  reveal = 1,
  timeOffset = 0,
  width,
  height,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);

  // `useLayoutEffect`, not `useEffect`: a still is screenshotted as soon as
  // React commits, and a passive effect can land on the far side of that. The
  // canvas has to be painted in the same commit that sized it.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    drawRibbonFrame(
      ctx,
      { ...settings, width, height },
      frame / fps + timeOffset,
      reveal,
    );
  });

  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      style={{ display: "block", width, height, ...style }}
    />
  );
};
