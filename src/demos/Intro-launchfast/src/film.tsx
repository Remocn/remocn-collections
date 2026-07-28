import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

import { Boundary, Ground, boundaryDur, boundaryStyle } from "./cut";
import { CLAMP, camera } from "./motion";

/**
 * ===========================================================================
 * The sequencer
 * ===========================================================================
 *
 * Deliberately not `<TransitionSeries>`. This film needs the plate and the
 * content to be governed by DIFFERENT rules at a boundary — the plate holds
 * still and cross-fades, the content travels — and a presentation cannot reach
 * into its own children to make that split. Threading it down by context works
 * until you notice that `TransitionSeries` wraps a scene that both enters and
 * exits in two presentations with the EXITING one outermost, so a naive inner
 * Provider wins and sits at p=1 for the scene's whole back half. Every scene's
 * exit then silently does nothing, and both boundaries look correct in
 * isolation. Sequencing by hand is thirty lines and has none of that.
 *
 * Layout is strictly sequential and never overlapping in the visual sense:
 *
 *     [ enter_1 ][ dwell_1 ][ enter_2 ][ dwell_2 ][ enter_3 ] ...
 *
 * During `enter_i` BOTH beat i-1 and beat i are mounted, but the outgoing one
 * is gone by p=0.42 and the incoming one does not appear until p=0.56, so they
 * are never both legible. Only `dwell` is screen time — a longer boundary eats
 * the dwell on both sides of it, which is the easiest way to accidentally
 * shorten a scene you thought you had lengthened.
 */

export type SceneProps = {
  /** frames since this beat's incoming boundary STARTED (not since it landed) */
  local: number;
  /** the beat's own held length, boundaries excluded */
  dwell: number;
  /** how many frames of `local` the arrival consumes — author beats after this */
  lead: number;
};

export type Beat = {
  id: string;
  dwell: number;
  /** the boundary that brings this beat IN */
  enter: Boundary;
  /** 0 = paper, 1 = ink */
  tone: 0 | 1;
  /** how much the camera pushes across this beat; 0 for a beat that must hold flat */
  push?: number;
  render: React.FC<SceneProps>;
};

export type Window = {
  beat: Beat;
  start: number;
  dwellStart: number;
  exitStart: number;
  end: number;
  enterDur: number;
  exitDur: number;
};

export const layout = (beats: Beat[]): { windows: Window[]; total: number } => {
  const windows: Window[] = [];
  let pos = 0;
  beats.forEach((beat, i) => {
    const enterDur = boundaryDur(beat.enter);
    const exitDur = i + 1 < beats.length ? boundaryDur(beats[i + 1].enter) : 0;
    const start = pos;
    const dwellStart = pos + enterDur;
    const exitStart = dwellStart + beat.dwell;
    pos = exitStart;
    windows.push({
      beat,
      start,
      dwellStart,
      exitStart,
      end: exitStart + exitDur,
      enterDur,
      exitDur,
    });
  });
  // the last beat plays out its own dwell; nothing follows it
  return { windows, total: pos };
};

export const Film: React.FC<{ beats: Beat[] }> = ({ beats }) => {
  const frame = useCurrentFrame();
  const { windows } = React.useMemo(() => layout(beats), [beats]);

  // which boundary, if any, is running right now
  let active: { b: Boundary; p: number; toneA: number; toneB: number } | null =
    null;
  for (let i = 1; i < windows.length; i += 1) {
    const w = windows[i];
    if (w.enterDur > 0 && frame >= w.start && frame < w.dwellStart) {
      active = {
        b: w.beat.enter,
        p: (frame - w.start) / w.enterDur,
        toneA: windows[i - 1].beat.tone,
        toneB: w.beat.tone,
      };
      break;
    }
  }

  const current =
    windows.find((w) => frame >= w.start && frame < w.exitStart) ??
    windows[windows.length - 1];
  const groundScale = camera(
    frame - current.start,
    current.exitStart - current.start,
    0,
    current.beat.push ?? 0.03,
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#ffffff", overflow: "hidden" }}>
      <Ground
        toneA={active ? active.toneA : current.beat.tone}
        toneB={active ? active.toneB : current.beat.tone}
        boundary={active ? active.b : null}
        p={active ? active.p : 0}
        scale={groundScale}
      />
      {windows.map((w, i) => {
        if (frame < w.start || frame >= w.end) return null;
        const enterP = w.enterDur
          ? interpolate(frame - w.start, [0, w.enterDur], [0, 1], CLAMP)
          : 1;
        const exitP = w.exitDur
          ? interpolate(frame - w.exitStart, [0, w.exitDur], [0, 1], CLAMP)
          : 0;
        const inBoundary = frame < w.dwellStart && w.enterDur > 0;
        const outBoundary = frame >= w.exitStart && w.exitDur > 0;

        // Boundaries COMPOSE — a scene can be exiting through one while it is
        // still technically inside the tail of the one that brought it in.
        // Multiply the opacities and concatenate the transforms rather than
        // letting the later one win.
        const a = inBoundary
          ? boundaryStyle(w.beat.enter, enterP, "in")
          : ({} as React.CSSProperties);
        const b = outBoundary
          ? boundaryStyle(windows[i + 1].beat.enter, exitP, "out")
          : ({} as React.CSSProperties);

        const Scene = w.beat.render;
        const mask = joinMask(a.maskImage, b.maskImage);
        return (
          /**
           * TWO LAYERS, and the split is load-bearing.
           *
           * The mask is a SCREEN-SPACE front: it has to stay on the same line
           * as the one the ground is drawing. A CSS mask is resolved in its
           * element's own box and only then mapped to the screen by that
           * element's transform — so a mask and a `translate` on the SAME
           * element means the front travels with the content and diverges from
           * the ground's by exactly the travel distance.
           *
           * Outer layer: the mask, never transformed.
           * Inner layer: everything that moves.
           *
           * Which is what lets a wipe DRAG its incoming scene: the front sweeps
           * in screen space while the content climbs into place underneath it.
           */
          <AbsoluteFill
            key={w.beat.id}
            style={{
              // a scene can be masked by the wipe that revealed it and by the
              // one erasing it at the same time; the later mask must not
              // silently replace the earlier one
              maskImage: mask,
              WebkitMaskImage: mask,
              maskComposite: "intersect",
              WebkitMaskComposite: "source-in",
            }}
          >
            <AbsoluteFill
              style={{
                opacity:
                  (Number(a.opacity ?? 1) as number) * (Number(b.opacity ?? 1) as number),
                translate: joinTranslate(a.translate, b.translate),
                scale: (Number(a.scale ?? 1) as number) * (Number(b.scale ?? 1) as number),
                filter: [a.filter, b.filter].filter(Boolean).join(" ") || undefined,
                transformOrigin: "50% 50%",
              }}
            >
              <Scene
                local={frame - w.start}
                dwell={w.exitStart - w.start}
                lead={w.enterDur}
              />
            </AbsoluteFill>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

const px = (v: unknown): [number, number] => {
  if (typeof v !== "string") return [0, 0];
  const m = v.match(/(-?[\d.]+)px\s+(-?[\d.]+)px/);
  return m ? [parseFloat(m[1]), parseFloat(m[2])] : [0, 0];
};

const joinMask = (a?: unknown, b?: unknown): string | undefined => {
  const parts = [a, b].filter((v): v is string => typeof v === "string");
  return parts.length ? parts.join(", ") : undefined;
};

const joinTranslate = (a?: unknown, b?: unknown): string => {
  const [ax, ay] = px(a);
  const [bx, by] = px(b);
  return `${ax + bx}px ${ay + by}px`;
};
