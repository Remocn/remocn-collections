/**
 * ===========================================================================
 * The register — read off mintlify.com's compiled stylesheet, not eyeballed
 * ===========================================================================
 *
 * Every value below is a custom property from the two stylesheets the homepage
 * loads (`/_next/static/chunks/3a1f814dd7743697.css` and `dfad2e085faa5507.css`).
 * Nothing here was picked from a screenshot.
 *
 * Two facts about this brand decided the whole film.
 *
 * 1. THE BRAND IS NOT ONE GREEN, IT IS A TRAVEL BETWEEN TWO. Their token list
 *    carries an ordered ramp — `--color-gradient-green-1` … `-6` — that runs
 *    #18e299 → #58e97f → #6dee6b → #81f25a → #95f648 → #a8fb36, i.e. mint at
 *    one end and lime at the other. It is never used as a fill. It is used as
 *    the stroke gradient across a *field of lines*, so the colour encodes
 *    POSITION rather than state: a thing that is further along is more lime.
 *
 * 2. The hero is not an image and not a video. It is a `<canvas>` running a
 *    component their bundle calls `RibbonCanvas`, whose geometry is a pure
 *    function of (line index, time, settings). See `ribbon.ts` — that function
 *    is ported here verbatim, and it is the spine of this film.
 *
 * The ground is warm paper, not white and not black. `--color-background-primary`
 * is #fefdfb in light and #0a0b0f in dark; mintlify.com ships light-first and
 * the ribbon's own default `background` is `#ffffff`. This film stays on paper
 * for its entire length — one ground, never crossfaded — which is what lets the
 * cut have no scene boundaries at all.
 */

// --- the ground -----------------------------------------------------------

/** `--color-background-primary` (light) — warm paper. The film's only ground. */
export const PAPER = "#fefdfb";
/** `--color-background-secondary` — the shade a raised surface sits on. */
export const PAPER_2 = "#faf8f5";
/** The literal `bg-[#f9f6f3]` on every feature card in their bento. */
export const CARD = "#f9f6f3";
/** `--color-background-gray-subtle` — the deepest paper tone. */
export const PAPER_3 = "#f9f8f7";

// --- the ink ramp ---------------------------------------------------------

/** `--color-foreground-primary` / `--color-neutral-800`. Headlines, body. */
export const INK = "#121715";
/** `--color-neutral-700` / `--color-foreground-secondary`. Secondary copy. */
export const INK_2 = "#485450";
/** `--color-neutral-500` / `--color-foreground-tertiary`. Labels, meta. */
export const INK_3 = "#717d79";
/** `--color-neutral-400` / `--color-foreground-muted`. Placeholder, rules. */
export const INK_4 = "#969e9b";
/** `--color-neutral-300`. Hairlines. */
export const INK_5 = "#cfcdca";
/** `--color-border-line` (light) — the 1px on every card and input. */
export const LINE = "#f1f0ee";
/** `--color-neutral-250` — the border that has to actually read at beat scale. */
export const LINE_2 = "#d9d7d4";

// --- the greens -----------------------------------------------------------
//
// Mintlify spends green in exactly two registers and never mixes them: BRAND
// (#0c8c5e, a deep green, on light grounds — text, icons, focus rings) and
// SIGNAL (#18e299, the mint, which on their light site appears only inside the
// ribbon gradient and as an 8%-alpha chip fill). This film keeps that split.
// There is no glow anywhere: on paper a glow is a grey smear, and their own
// design system has no blur token on a green.

/** `--color-brand` (light) / `--color-brand-light`. Green as *text*. */
export const BRAND = "#0c8c5e";
/** `--color-brand-vivid`. The one step up, for a live state. */
export const BRAND_VIVID = "#1fa77a";
/** `--color-speedy-mint`, `--color-gradient-green-1`, `--color-brand` (dark). */
export const MINT = "#18e299";
/** `--color-mint-dark`. */
export const MINT_DARK = "#17cf85";
/** `--color-light-mint` — the 8% chip fill resolved to a flat tint. */
export const MINT_LIGHT = "#d2f7ea";
/** `--color-midnight-green` — the only near-black with a hue in the system. */
export const MIDNIGHT = "#0e1d18";

/**
 * `--color-gradient-green-1` … `-6`, in order. The ribbon field interpolates
 * across this from its first line to its last, which is why line 0 is mint and
 * line 23 is lime and every line between is a fixed step along the ramp.
 */
export const GREEN_RAMP = [
  "#18e299",
  "#58e97f",
  "#6dee6b",
  "#81f25a",
  "#95f648",
  "#a8fb36",
] as const;

/** The two ends the real `RibbonCanvas` is configured with. */
export const RIBBON_START = "#18e299";
export const RIBBON_END = "#baff24";

/**
 * `particleColors`, verbatim from their `DEFAULT_SETTINGS`.
 *
 * This is the single most surprising thing in the brand: the dots travelling
 * along a *green* field are purple, amber, blue and pink. Nothing else on
 * mintlify.com is any of these colours. They are the only chromatic accents in
 * the system and they exist to say one thing — the traffic is not Mintlify, the
 * traffic is everybody else. Which is the whole product claim, encoded in four
 * hex values, so this film never recolours them.
 */
export const PARTICLES = ["#d87cff", "#ffa723", "#44aeff", "#ffa3d3"] as const;

// --- geometry -------------------------------------------------------------

/** Their cards are `rounded-xl`; chips and inputs `rounded-[4px]`/`[2px]`. */
export const RADIUS = { chip: 4, input: 8, card: 12, panel: 16 } as const;

/**
 * The bento's real measurements: `gap-4` between cards, `grid-auto-rows` of
 * 25.75rem, cards `p-8`, over a 3-column grid. Scaled by BENTO_K at beat size.
 */
export const BENTO = { cols: 3, rowH: 412, gap: 16, pad: 32 } as const;

// --- format ---------------------------------------------------------------

export const W = 1920;
export const H = 1080;
export const FPS = 30;
