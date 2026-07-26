import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont } from "@remotion/fonts";

import { ThumbFrame } from "./kit";
import { ClaudeWordmark } from "@/demos/introducing-opus-5/logo";
import {
  ANTHROPIC_FACES,
  MONO,
  SANS,
  SERIF,
  anthropicFontUrl,
} from "@/demos/introducing-opus-5/theme";

// Claude's own three faces, the exact woff2 claude.com serves. ThumbFrame holds
// the still until this resolves, so the cover is never shipped in a fallback.
const ANTHROPIC_FONTS = Promise.all(
  ANTHROPIC_FACES.map((face) =>
    loadFont({
      family: face.family,
      url: anthropicFontUrl(face.file),
      weight: "400",
    }).catch(() => undefined),
  ),
);

// claude.com's live tokens — the same ones the video is cut in.
const CANVAS = "#141413"; // --color-gray-950
const INK = "#faf9f5"; // --color-gray-050
const MUTED = "#87867f"; // --color-gray-500
const FAINT = "#5e5d59"; // --color-gray-600
const CLAY = "#d97757"; // --color-clay — the one accent
const HAIR = "rgba(250,249,245,0.16)";
const BAR_DIM = "rgba(250,249,245,0.22)";

/**
 * The cover for the Claude Opus 5 launch cut.
 *
 * The claim is the hook, so it takes the left column at poster scale and breaks
 * into three short lines — a full-width "Frontier intelligence, half the price"
 * would have to drop to ~60px to fit, and that is exactly the size YouTube's
 * grid destroys. The payoff line carries the only colour in the frame.
 *
 * The right column is the video's own Frontier-Bench plot, reduced to the one
 * thing it says: a short dim bar, a tall clay one, 2×. Two rectangles survive
 * any downscale, which is more than can be said for a stat line.
 */
export const IntroducingOpus5Thumb: React.FC = () => (
  <ThumbFrame background={CANVAS} fonts={[ANTHROPIC_FONTS]}>
    <AbsoluteFill>
      {/* clay light, weighted to the plot so the tall bar sits in the glow */}
      <div
        style={{
          position: "absolute",
          left: 660,
          top: -260,
          width: 980,
          height: 980,
          borderRadius: 9999,
          background:
            "radial-gradient(circle, rgba(217,119,87,0.26) 0%, rgba(217,119,87,0.08) 42%, rgba(20,20,19,0) 68%)",
          filter: "blur(28px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -260,
          top: 380,
          width: 720,
          height: 720,
          borderRadius: 9999,
          background:
            "radial-gradient(circle, rgba(217,119,87,0.13) 0%, rgba(217,119,87,0.04) 45%, rgba(20,20,19,0) 70%)",
          filter: "blur(34px)",
        }}
      />

      {/* the real lockup — Anthropic's spark and letterforms, not re-typed */}
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 54,
          display: "flex",
          alignItems: "center",
          gap: 13,
        }}
      >
        <ClaudeWordmark width={228} color={INK} markColor={CLAY} />
        <span
          style={{
            fontFamily: SERIF,
            fontWeight: 400,
            fontSize: 44,
            lineHeight: "44px",
            color: INK,
            paddingBottom: 3,
          }}
        >
          Opus 5
        </span>
      </div>

      {/* the claim */}
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 172,
          width: 680,
          fontFamily: SERIF,
          fontWeight: 400,
          fontSize: 94,
          lineHeight: "104px",
          color: INK,
        }}
      >
        Frontier
        <br />
        intelligence,
        <br />
        <span style={{ color: CLAY }}>half the price</span>
      </div>

      <div
        style={{
          position: "absolute",
          left: 80,
          top: 528,
          width: 640,
          height: 1,
          background: HAIR,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 560,
          fontFamily: SANS,
          fontWeight: 400,
          fontSize: 27,
          lineHeight: "34px",
          color: MUTED,
        }}
      >
        Available today · $5 / $25 per million tokens
      </div>

      {/* the Frontier-Bench plot, reduced to its one claim */}
      <div
        style={{
          position: "absolute",
          left: 1016,
          top: 156,
          fontFamily: MONO,
          fontWeight: 400,
          fontSize: 82,
          lineHeight: "82px",
          color: CLAY,
        }}
      >
        2×
      </div>

      <div
        style={{
          position: "absolute",
          left: 862,
          top: 428,
          width: 104,
          height: 172,
          borderRadius: 4,
          background: BAR_DIM,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 1016,
          top: 252,
          width: 104,
          height: 348,
          borderRadius: 4,
          background: CLAY,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 800,
          top: 600,
          width: 400,
          height: 2,
          background: HAIR,
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 862,
          top: 616,
          fontFamily: SANS,
          fontWeight: 400,
          fontSize: 26,
          color: MUTED,
        }}
      >
        Opus 4.8
      </div>
      <div
        style={{
          position: "absolute",
          left: 1016,
          top: 616,
          fontFamily: SANS,
          fontWeight: 400,
          fontSize: 26,
          color: INK,
        }}
      >
        Opus 5
      </div>
      <div
        style={{
          position: "absolute",
          left: 800,
          top: 664,
          fontFamily: MONO,
          fontWeight: 400,
          fontSize: 24,
          color: FAINT,
        }}
      >
        Frontier-Bench v0.1
      </div>
    </AbsoluteFill>
  </ThumbFrame>
);
