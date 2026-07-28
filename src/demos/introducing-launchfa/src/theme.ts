import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

/**
 * LaunchFast's real register.
 *
 * Every value below was read off launchfa.st's own compiled Tailwind v4
 * stylesheet (`/_astro/UrlReplacer.*.css`) on 2026-07-28, not eyeballed off a
 * screenshot. That matters here more than usual, because the site's brand is
 * almost entirely absence of colour and it is very easy to "improve" it into
 * something it isn't.
 *
 * THE FIND: LaunchFast's brand colour is black. Literally — their theme block
 * declares
 *
 *     --color-branding: #000
 *     --color-launchfast: #000
 *
 * and the favicon, which is *named* `purple-icon.png`, decodes to pure black
 * and white with no purple pixel anywhere in it. The purple is a filename.
 *
 * The single chromatic utility class in the entire homepage markup is one
 * `text-amber-500`, and it is on the five-star rating beside the builder
 * avatars. So the site spends its only colour on social proof — and this film
 * spends its only colour in exactly the same place, once, in the CTA. See
 * SPARK below.
 */
const { fontFamily: INTER_FAMILY } = loadInter("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "600"],
});

export const SANS = `${INTER_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;

/**
 * Their `--font-mono`, verbatim. LaunchFast never loads a webfont for it — the
 * system stack IS the brand value, so substituting Geist Mono or JetBrains here
 * would be inventing a typeface they don't use. It appears in one place in this
 * cut (the URL in the CTA) and nowhere else.
 */
export const MONO = `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace`;

// ---------------------------------------------------------------------------
// Palette — their theme block, unedited
// ---------------------------------------------------------------------------

/** --color-background */
export const PAPER = "#ffffff";
/** --color-foreground */
export const INK = "#0a0a0a";
/** --color-branding / --color-launchfast — and the mark's disc */
export const DISC = "#000000";
/** --color-muted */
export const MUTED = "#f5f5f5";
/** --color-muted-foreground — body copy, and the continuation half of a two-tone line */
export const MUTED_FG = "#737373";
/** --color-sidebar */
export const SIDEBAR = "#fafafa";
/** --color-soft — hairlines and card borders on paper */
export const SOFT = "#e5e5e5";

/**
 * The one amber. `text-amber-500` = oklch(76.9% .188 70.08) ≈ #f59e0b, and on
 * launchfa.st it appears exactly once, on the star rating.
 *
 * It appears exactly once here too, on the same thing, in the CTA scene. Do not
 * reach for it to "warm up" a frame that feels cold — the coldness is the
 * brand, and an accent that shows up twice stops being an accent.
 */
export const SPARK = "#f59e0b";

// ---------------------------------------------------------------------------
// The inverted stage
// ---------------------------------------------------------------------------

/**
 * The film has one black scene, and this is its ink. Note it is NOT `PAPER` —
 * inverting a #fff/#0a0a0a page gives #0a0a0a/#fff, and the off-black is the
 * one the site actually owns, so the black stage is `DISC` (#000, the mark's
 * own disc) with `PAPER` type on it. That pairing is the mark, blown up to
 * fill the frame, which is the whole point of the inversion.
 */
export const INV_BG = DISC;
export const INV_FG = PAPER;
/** hairlines on the black stage — the same 9% weight as SOFT reads on paper */
export const INV_SOFT = "#242424";
export const INV_MUTED_FG = "#8f8f8f";

// ---------------------------------------------------------------------------
// The exhaust axis
// ---------------------------------------------------------------------------

/**
 * The mark's three speed streaks are 45° slashes running down-left (traced off
 * the favicon: each scanline of a streak shifts exactly -1px in x per +1px in
 * y). So 45° down-left is not a design choice imposed on the brand — it is the
 * only angle the brand already has, and every wipe, every slab and every travel
 * vector in this cut is parallel or perpendicular to it.
 *
 * `AXIS_DEG` is in CSS-gradient convention (0deg points up, 90deg points
 * right), so 225deg is down-left. The complement 45deg is up-right, used for
 * the one boundary that reverses.
 */
export const AXIS_DEG = 225;
export const AXIS_BACK_DEG = 45;
/** the same direction as a unit vector in screen space (y grows downward) */
export const AXIS_VEC: readonly [number, number] = [-Math.SQRT1_2, Math.SQRT1_2];

// ---------------------------------------------------------------------------
// Radii — their scale, re-pitched for a 1920 stage
// ---------------------------------------------------------------------------
//
// The site's tokens are .25/.375/.5/.75/1rem, i.e. 4/6/8/12/16px on a browser
// page. A 1920 frame is ~1.5x a 1280 container, so chrome that should read as
// "the same corner" needs the same multiplier — otherwise every panel in the
// film looks sharper than the site's and the UI reads as someone else's.
export const R_SM = 6;
export const R_MD = 9;
export const R_LG = 12;
export const R_XL = 18;
export const R_2XL = 24;

// ---------------------------------------------------------------------------
// Type scale
// ---------------------------------------------------------------------------
//
// Their heading sizes on a browser page top out near 60px. Scaling that
// geometrically to 1920 (x1.5 = 90px) is the obvious move and it is wrong in
// the same direction every time: a page is read from 60cm with the option to
// lean in, a frame is read from across a room with none. So the RATIOS below
// are the site's and the FLOOR is video's — nothing carrying meaning drops
// under 24px, body copy sits near 34, and a hero line fills 60-75% of frame
// width.
export const DISPLAY = 168; // the proof number, and it only ever appears alone
export const HERO = 88;
export const H2 = 62; // the two-tone paragraph
export const H3 = 44;
export const BODY = 34;
export const BODY_SM = 28;
export const CAPTION = 22;

export const LH_TIGHT = 1.08;
export const LH_DENSE = 1.16;
export const LH_BODY = 1.5;

/**
 * Optical tracking only, and only on display sizes — Inter needs a touch of
 * negative tracking above ~60px or the counters open up. Body copy is 0.
 *
 * There is deliberately no positive-tracking token in this file. The site has
 * exactly one `tracking-wider uppercase` micro-label and this cut does not
 * reproduce it: spaced-out caps is the single most reliable tell of a template.
 */
export const TIGHT = "-0.022em";
export const TIGHTER = "-0.032em";

/** the site's left gutter (78/1280), held at the same ratio on 1920 */
export const PAD = 118;

export const CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
