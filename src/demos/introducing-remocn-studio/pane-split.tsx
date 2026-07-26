import React from "react";
import { AbsoluteFill, Easing, interpolate, useVideoConfig } from "remotion";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export type PaneSplitProps = {
  /** where the frame is cut, 0–1 across the width. Matches the app's handle. */
  at?: number;
  /** hairline colour of the seam — the app's own --border */
  seam?: string;
  /** how far each half travels, as a fraction of the width */
  travel?: number;
};

/**
 * pane-split — the transition the app itself suggests.
 *
 * remocn studio is a `ResizablePanelGroup`: three panes divided by draggable
 * hairline handles. This cuts the outgoing frame along one of those handles
 * and drives the two halves apart, the way a handle dragged past its limit
 * would. A one-pixel seam lights up on the cut line first, so the split reads
 * as the app's own geometry giving way rather than as a generic wipe.
 *
 * The incoming scene is revealed underneath, easing up from 0.965 — it is
 * already in place before the halves clear, so the frame is never empty.
 */
const PaneSplitPresentation: React.FC<
  TransitionPresentationComponentProps<PaneSplitProps>
> = ({ children, presentationProgress, presentationDirection, passedProps }) => {
  const { width } = useVideoConfig();
  const {
    at = 0.52,
    seam = "rgba(255,255,255,0.1)",
    travel = 0.62,
  } = passedProps;
  const p = presentationProgress;

  if (presentationDirection === "entering") {
    // Underneath the whole time — it must never arrive empty.
    const rise = interpolate(p, [0, 0.82], [0.965, 1], {
      ...clampOpts,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    });
    const opacity = interpolate(p, [0, 0.3], [0, 1], clampOpts);
    return (
      <AbsoluteFill style={{ opacity, transform: `scale(${rise})` }}>
        {children}
      </AbsoluteFill>
    );
  }

  // The seam lights before anything moves — 3 frames of anticipation at 30fps
  // sit inside the first ~12% of a 24-frame transition.
  const seamLight = interpolate(p, [0, 0.12, 0.34], [0, 1, 0], clampOpts);

  // Accelerating departure: the halves are shoved, they do not glide.
  const shove = interpolate(p, [0.1, 1], [0, 1], {
    ...clampOpts,
    easing: Easing.bezier(0.5, 0, 0.75, 0.4),
  });
  // Opacity runs its own, shorter curve so the halves are gone before they
  // have finished travelling — never a matched pair.
  const fade = interpolate(p, [0.18, 0.72], [1, 0], {
    ...clampOpts,
    easing: Easing.bezier(0.4, 0, 0.9, 0.5),
  });

  const dx = width * travel * shove;
  const cut = at * 100;

  return (
    <AbsoluteFill>
      {/* left half */}
      <AbsoluteFill
        style={{
          clipPath: `inset(0 ${100 - cut}% 0 0)`,
          opacity: fade,
          transform: `translateX(${-dx}px)`,
        }}
      >
        {children}
      </AbsoluteFill>
      {/* right half */}
      <AbsoluteFill
        style={{
          clipPath: `inset(0 0 0 ${cut}%)`,
          opacity: fade,
          transform: `translateX(${dx}px)`,
        }}
      >
        {children}
      </AbsoluteFill>
      {/* the handle giving way */}
      <AbsoluteFill style={{ opacity: seamLight, pointerEvents: "none" }}>
        <div
          style={{
            background: seam,
            bottom: 0,
            left: `${cut}%`,
            position: "absolute",
            top: 0,
            width: 1,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export function paneSplit(
  props: PaneSplitProps = {},
): TransitionPresentation<PaneSplitProps> {
  return {
    component: PaneSplitPresentation,
    props,
  };
}
