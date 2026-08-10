import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

import { MONO } from "./fonts";
import { FAINT, INK, LIME, clampOpts } from "./theme";

// ===========================================================================
// The caption track. It names the component currently on screen and it is the
// one thing in the film that is never treated: it lives above every filter and
// every transition, in the margin outside the safe frame, so it stays legible
// under an ASCII ramp and a mosaic alike. Everything below it is the material.
//
// The name re-types on each change — that retype is the event that tells you a
// swap happened, which is what lets the filter montage use hard cuts without
// reading as ten unrelated shots.
// ===========================================================================

export type HudEntry = {
  /** Absolute film frame this slug appears on. */
  at: number;
  category: string;
  name: string;
};

const TYPE_PER_CHAR = 1.1; //   frames per character while the name writes on

export const Hud: React.FC<{ entries: HudEntry[]; fadeOutAt: number }> = ({
  entries,
  fadeOutAt,
}) => {
  const frame = useCurrentFrame();

  const active = entries.reduce<HudEntry | null>(
    (found, entry) => (frame >= entry.at ? entry : found),
    null,
  );
  // An entry with no name is a deliberate clear — the beats that run nothing
  // (the clean return, the count) carry no credit rather than a stale one.
  if (!active || !active.name) {
    return null;
  }

  const since = frame - active.at;
  const written = Math.floor(since / TYPE_PER_CHAR);
  const fade = interpolate(frame, [fadeOutAt, fadeOutAt + 14], [1, 0], {
    ...clampOpts,
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        bottom: 24,
        display: "flex",
        alignItems: "baseline",
        gap: 14,
        opacity: fade,
        fontFamily: MONO,
        fontSize: 22,
      }}
    >
      <span style={{ color: LIME }}>▸</span>
      <span style={{ color: FAINT }}>{active.category}</span>
      {/* Left-anchored, so writing the name never re-centres the row. */}
      <span style={{ color: INK, whiteSpace: "pre" }}>
        {active.name.split("").map((char, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed-length slug
            key={i}
            style={{ opacity: i < written ? 1 : 0 }}
          >
            {char}
          </span>
        ))}
      </span>
    </div>
  );
};
