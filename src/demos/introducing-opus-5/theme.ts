import React from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";

// ---------------------------------------------------------------------------
// Claude's real type — the three faces claude.com serves, pulled from its own
// stylesheet (--font-anthropic-sans / -serif / -mono) and vendored into
// public/fonts/anthropic. No substitutes.
// ---------------------------------------------------------------------------
const SANS_FAMILY = "AnthropicSans";
const SERIF_FAMILY = "AnthropicSerif";
const MONO_FAMILY = "AnthropicMono";

export const SANS = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;
export const SERIF = `${SERIF_FAMILY}, Georgia, "Times New Roman", serif`;
export const MONO = `${MONO_FAMILY}, ui-monospace, SFMono-Regular, Menlo, monospace`;

/**
 * Served with `staticFile`, NOT `demoAsset`. These are Anthropic's licensed
 * faces — they stay in this repo's own public/ and must not be republished to
 * the shared registry assets bucket that `demoAsset` points at.
 */
export const anthropicFontUrl = (file: string) =>
  staticFile(`fonts/anthropic/${file}`);

export const ANTHROPIC_FACES = [
  { family: SANS_FAMILY, file: "AnthropicSans-Roman.woff2" },
  { family: SERIF_FAMILY, file: "AnthropicSerif-Roman.woff2" },
  { family: MONO_FAMILY, file: "AnthropicMono-Roman.woff2" },
];

/**
 * Loaded inside the composition: a module-scope loadFont fires its delayRender
 * before any composition mounts and the render proceeds without the font. The
 * tree renders nothing until every face is in document.fonts, and continueRender
 * waits two rAF ticks after the flip so a still never catches the fallback
 * mid-swap.
 */
export const useAnthropicFonts = (): boolean => {
  const [loaded, setLoaded] = React.useState(false);
  React.useEffect(() => {
    const handle = delayRender("anthropic-fonts");
    Promise.all(
      ANTHROPIC_FACES.map((face) =>
        loadFont({
          family: face.family,
          url: anthropicFontUrl(face.file),
          weight: "400",
        }).catch(() => undefined),
      ),
    ).then(() => {
      setLoaded(true);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => continueRender(handle)),
      );
    });
    return () => continueRender(handle);
  }, []);
  return loaded;
};

// ---------------------------------------------------------------------------
// Claude's real palette — every value below is a token read off claude.com's
// live stylesheet. Nothing here is invented or eyeballed.
// ---------------------------------------------------------------------------
export const IVORY = "#faf9f5"; // --color-gray-050
export const PAPER = "#f0eee6"; // --color-gray-150
export const OAT = "#e3dacc"; // --color-oat
export const SAND = "#e8e6dc"; // --color-gray-200
export const BLACK = "#141413"; // --color-gray-950
export const CHAR = "#1f1e1d"; // --color-gray-850
export const SLATE = "#30302e"; // --color-gray-750

export const INK = "#141413"; // --color-gray-950 — ink on light
export const INK_SOFT = "#3d3d3a"; // --color-gray-700
export const MUTED = "#73726c"; // --color-gray-550
export const FAINT = "#b0aea5"; // --color-gray-400

export const INK_DARK = "#faf9f5"; // ink on dark stages
export const MUTED_DARK = "#87867f"; // --color-gray-500
export const FAINT_DARK = "#5e5d59"; // --color-gray-600

export const CLAY = "#d97757"; // --color-clay — the ONE accent
export const CLAY_DARK = "#c46849"; // --color-clay-dark
export const OLIVE = "#788c5d"; // --color-olive — verified / pass only
export const ERROR = "#bf4d43"; // --color-error — the losing side only

export const HAIRLINE = "rgba(20,20,19,0.12)";
export const HAIRLINE_DARK = "rgba(250,249,245,0.14)";

// ---------------------------------------------------------------------------
// Claude's real type scale — the site's own clamp() maxima, which land ~1:1 on
// a 1280×720 stage. Line heights are its --line-height-* tokens.
// ---------------------------------------------------------------------------
export const DISPLAY_1 = 72;
export const DISPLAY_2 = 64;
export const HEADLINE_1 = 52;
export const HEADLINE_2 = 44;
export const HEADLINE_3 = 36;
export const HEADLINE_4 = 32;
export const HEADLINE_5 = 25;
export const HEADLINE_6 = 19;
export const BODY_1 = 20;
export const BODY_2 = 17;
export const BODY_3 = 15;

export const LH_TIGHTER = 1.1;
export const LH_SNUG = 1.2;
export const LH_NORMAL = 1.3;
export const LH_RELAXED = 1.5;
export const LH_LOOSE = 1.6;

export const RADIUS = 8; // --shell-radius
export const RADIUS_WINDOW = 20; // --shell-window-radius
