import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

import { MONO } from "../fonts";
import { FAINT, INK, LIME, OBSIDIAN, clampOpts } from "../theme";

// ===========================================================================
// The command, and nothing else.
//
// There was a headline over this — a count and a claim — and it was doing the
// job the previous twenty seconds had already done. After a console dense with
// true small things, a bare stage with one line on it reads as the point being
// made rather than as a gap, and the line is more useful at the size it can
// actually be read at.
// ===========================================================================

const PREFIX = "npx shadcn@latest add ";
const PACKAGE = "@remocn/pixelate-region";
const COMMAND = PREFIX + PACKAGE;
const TYPE_AT = 18;
const TYPE_PER_CHAR = 0.85;
const SIZE = 52;

export const INSTALL_FRAMES = 112;

export const InstallScene: React.FC = () => {
  const frame = useCurrentFrame();

  const written = Math.max(0, Math.floor((frame - TYPE_AT) / TYPE_PER_CHAR));
  const typing = written < COMMAND.length;
  // A caret renders only once the command has started — none idling on a bare $.
  const caretOn =
    frame >= TYPE_AT && (typing || Math.floor((frame - TYPE_AT) / 14) % 2 === 0);

  return (
    <AbsoluteFill
      style={{ background: OBSIDIAN, overflow: "hidden", display: "block" }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(242,242,242,0.16) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          opacity: 0.4,
        }}
      />

      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
          gap: 22,
          fontFamily: MONO,
          fontSize: SIZE,
          opacity: interpolate(frame, [TYPE_AT - 8, TYPE_AT], [0, 1], clampOpts),
        }}
      >
        <span style={{ color: LIME }}>$</span>
        {/* The unwritten characters still occupy their space, so the row is at
            its final width from the first frame — the line is never re-laid-out
            while it writes, and the whole thing never re-centres. The caret is
            drawn inside the cell it is standing on rather than inserted between
            cells, for the same reason. */}
        <span style={{ whiteSpace: "pre" }}>
          {COMMAND.split("").map((char, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed command
            <span key={i} style={{ position: "relative", display: "inline-block" }}>
              <span
                style={{
                  opacity: i < written ? 1 : 0,
                  color: i < PREFIX.length ? FAINT : INK,
                }}
              >
                {char}
              </span>
              {i === written && caretOn ? (
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    top: "0.08em",
                    width: "0.56em",
                    height: "1.05em",
                    background: LIME,
                  }}
                />
              ) : null}
            </span>
          ))}
        </span>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
