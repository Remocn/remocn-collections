import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

import { LineByLineSlide } from "../components/remocn/line-by-line-slide";
import { MONO } from "../fonts";
import { FAINT, INK, LIME, OBSIDIAN, clampOpts } from "../theme";

// ===========================================================================
// Act IV — the count and the command. The one beat in the film with no picture
// under it: after sixteen treatments of the same frame, an empty stage reads as
// the point being made rather than as a gap.
// ===========================================================================

const PREFIX = "npx shadcn@latest add ";
const PACKAGE = "@remocn/tv-power-off";
const COMMAND = PREFIX + PACKAGE;
const TYPE_AT = 40; //          frame the command starts writing
const TYPE_PER_CHAR = 0.85;

export const InstallScene: React.FC = () => {
  const frame = useCurrentFrame();

  const written = Math.max(
    0,
    Math.floor((frame - TYPE_AT) / TYPE_PER_CHAR),
  );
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

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 300,
          height: 240,
        }}
      >
        <LineByLineSlide
          text={"Sixteen components.\nOne command."}
          fontSize={82}
          fontWeight={400}
          color={INK}
          distance={40}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 634,
          display: "flex",
          justifyContent: "center",
          alignItems: "baseline",
          gap: 14,
          fontFamily: MONO,
          fontSize: 30,
          opacity: interpolate(frame, [TYPE_AT - 8, TYPE_AT], [0, 1], clampOpts),
        }}
      >
        <span style={{ color: LIME }}>$</span>
        {/* The unwritten characters still occupy their space, so the row is at
            its final width from the first frame — the line is never re-laid-out
            while it writes. The caret is drawn inside the cell it is standing
            on rather than inserted between cells, for the same reason. */}
        <span style={{ whiteSpace: "pre" }}>
          {COMMAND.split("").map((char, i) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed command
              key={i}
              style={{ position: "relative", display: "inline-block" }}
            >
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
      </div>
    </AbsoluteFill>
  );
};
