import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/GeistMono";

/**
 * Neon's real type. neon.com serves exactly three faces from its own
 * stylesheet: `Inter` (--font-inter, the whole site), `GeistMono`
 * (--font-geist-mono, code + the `A DATABRICKS COMPANY` line) and `esbuild`
 * (--font-title). `font-title` is declared but never used on the homepage —
 * every heading resolves to Inter — so Inter and Geist Mono carry the cut.
 * Both are on Google Fonts, so nothing needs vendoring or delayRender gating.
 *
 * Weights match the site: body 400, headings 500 (--font-weight-medium).
 */
const { fontFamily: INTER_FAMILY } = loadInter("normal", {
  subsets: ["latin"],
  weights: ["400", "500"],
});
const { fontFamily: MONO_FAMILY } = loadMono("normal", {
  subsets: ["latin"],
  weights: ["400", "500"],
});

export const SANS = `${INTER_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;
export const MONO = `${MONO_FAMILY}, ui-monospace, SFMono-Regular, Menlo, monospace`;

// ---------------------------------------------------------------------------
// Neon's real palette. Every value below was read off neon.com's own compiled
// stylesheet (the `gray-new-*` ramp, `black-new`, and the brand green), not
// eyeballed off a screenshot.
// ---------------------------------------------------------------------------

/** the brand green — 78 occurrences in the stylesheet, more than any other hex */
export const GREEN = "#00e599";
/** the mark's own fill in dark mode (`.dark` logo variant) */
export const GREEN_MARK = "#34d59a";
/** the second stop of the hero's gradient ramp */
export const TEAL = "#00e5bf";
/** deep green, the far end of the hero gradient */
export const GREEN_DEEP = "#0b4c43";
/** mid green, used for chart strokes on the light stage */
export const GREEN_MID = "#39a57d";

/** --black-new — the stage */
export const BLACK = "#0c0d0d";
/** the CTA section's own background */
export const CTA_BG = "#151617";
/** gray-new-8 */
export const INK_08 = "#131415";
/** gray-new-10 */
export const INK_10 = "#18191b";
/** gray-new-15 — card fills */
export const INK_15 = "#242628";
/** gray-new-20 — hairlines on dark */
export const INK_20 = "#303236";
/** gray-new-30 */
export const GRAY_30 = "#494b50";
/** gray-new-40 — the dark-stage border token */
export const GRAY_40 = "#61646b";
/** gray-new-50 — the continuation half of a two-tone heading on dark */
export const GRAY_50 = "#797d86";
/** gray-new-60 */
export const GRAY_60 = "#94979e";
/** gray-new-70 */
export const GRAY_70 = "#afb1b6";
/** gray-new-80 — body copy on dark */
export const GRAY_80 = "#c9cbcf";
/** gray-new-90 */
export const GRAY_90 = "#e4e5e7";
/** gray-new-98 */
export const WHITE = "#fafafa";
export const PURE_WHITE = "#ffffff";

/** the mint stage the autoscaling section sits on */
export const MINT = "#e4f1eb";
/** ink on the mint stage — the site's `text-black-pure` */
export const MINT_INK = "#000000";
/** the continuation half of a two-tone heading on mint (gray-new-40) */
export const MINT_MUTED = "#61646b";

/** Databricks red, for the parent-company mark only */
export const DATABRICKS = "#ff3621";

// ---------------------------------------------------------------------------
// Neon UI's own dark-theme tokens.
//
// These are NOT the marketing site's `gray-new-*` ramp — they are the values in
// `tokens.css` from Neon's component registry, i.e. what their product surfaces
// are actually built from. The two ramps are close but not the same, and for
// anything that is meant to read as a piece of the Neon console it is these
// that are correct: a card is #131414, not #18191b, and a border is #262727,
// not #303236.
// ---------------------------------------------------------------------------
/** --card */
export const UI_CARD = "#131414";
/** --border */
export const UI_BORDER = "#262727";
/** --muted / --accent */
export const UI_MUTED = "#1a1b1b";
/** --muted-foreground */
export const UI_MUTED_FG = "#9ca3af";
/** --foreground */
export const UI_FG = "#f3f4f6";
/** --status-active */
export const STATUS_ACTIVE = "#00e599";
/** --status-scaling — the one amber in the whole system */
export const STATUS_SCALING = "#f59e0b";
/** --status-sleeping */
export const STATUS_SLEEPING = "#6b7280";

/**
 * Neon UI's radius scale. Their surfaces are noticeably sharper than the
 * 12-14px everything-is-a-pill default: panels are `rounded-lg`, wells sit a
 * step tighter, and badges are `rounded-sm`, which is nearly square.
 */
export const R_PANEL = 8;
export const R_WELL = 6;
export const R_BADGE = 3;

/**
 * The status breathe, verbatim from their `neon-status-breathe` keyframes:
 * 2.6s ease-in-out, opacity 0.45 -> 1 -> 0.45, with a 6px glow only at the
 * peak. Their own comment is explicit that this is a breath and "never a
 * blink" — a hard on/off dot is the tell this replaces.
 */
export const BREATHE_SECONDS = 2.6;

export const HAIRLINE = "rgba(255,255,255,0.09)";
export const HAIRLINE_MINT = "rgba(0,0,0,0.10)";

// ---------------------------------------------------------------------------
// Neon's type scale, re-pitched for video.
//
// The site's own values are 72 / 80 / 48 / 16 on a 1600px container. Scaling
// those to a 1280px stage geometrically (×0.78) is the obvious move and it is
// wrong: a browser page is read from 60cm with the option to lean in, and a
// frame is read from across a room with none. The ratios below are the site's,
// but the *floor* is video's, and the ceiling is too: a hero line should fill
// 60-80% of the frame width, body copy sits near 26px, and nothing carrying
// meaning drops under 18px. Web-sized type is the single most reliable way to
// make a frame read as a screenshot of a website rather than as a shot.
//
// Line heights are its `leading-dense` (1.125) and `leading-none` (1) tokens;
// tracking is its `tracking-tighter` (-0.04em) / `tracking-extra-tight`
// (-0.02em). These are static brand values — nothing here animates.
// ---------------------------------------------------------------------------
export const HERO = 68; // site 72px
export const DISPLAY = 72; // site 80px — the closing statement
export const H2 = 48; // site 48px — the two-tone section headings
export const H3 = 34;
export const BODY = 26;
export const BODY_SM = 22;
export const CAPTION = 18;

export const LH_DENSE = 1.125; // `leading-dense`
export const LH_NONE = 1; // `leading-none`
export const LH_BODY = 1.45;

export const TIGHTER = "-0.04em"; // `tracking-tighter`
export const TIGHT = "-0.02em"; // `tracking-extra-tight`

/** the site's `indent-24` — a 96px first-line indent on every section heading */
export const INDENT = 72; // 96px × 0.78

/** `rounded-full` pill buttons, h-11 px-7 */
export const BTN_H = 36;
export const BTN_PX = 22;

export const CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
