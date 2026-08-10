/**
 * ===========================================================================
 * The register — read off creem.io's compiled stylesheet, not eyeballed
 * ===========================================================================
 *
 * Every value below is a custom property from `/_next/static/css/68b8…css`.
 * Two facts about this brand decided the whole film:
 *
 * 1. The body class is literally `neo-brut`. Creem's design system is
 *    neo-brutalism: a solid fill, a thick BLACK border, and a hard offset
 *    shadow with ZERO blur — `Npx Npx 0px 0px COLOR`. The scale is named and
 *    quantised: `shadow-nb-{ink|violet|peach|green}-{1|sm|md|lg|xl|2xl|3xl}`
 *    resolves to N ∈ {1, 2, 3, 4, 5, 6, 8}. See EXTRUDE below.
 *
 * 2. That shadow is not decoration, it is a DEPTH COORDINATE, and the site
 *    animates it. `.nb-interactive` reads, verbatim:
 *
 *        .nb-interactive        { transition: all .15s ease-out }
 *        .nb-interactive:hover  { transform: translate(-1px, -1px) }
 *        .nb-interactive:active { transform: translate( 1px,  1px) }
 *
 *    paired with `shadow-[3px…]` → `hover:shadow-[4px…]` → `active:shadow-[0px…]`.
 *    A surface rises AWAY from the extrusion and presses INTO it, along one
 *    fixed 45° vector, and the amount is a single integer. There is no blur, no
 *    perspective and no gradient anywhere in the system — a thing is either
 *    flat or raised, and how raised is the shadow.
 *
 * The film inherits that as its only verb. See MOTION.md.
 */

// --- the three grounds ----------------------------------------------------
//
// creem.io alternates exactly three full-bleed grounds, and separates them
// with a hand-drawn wave — never a straight edge. The film uses all three and
// keeps the wave as one of its transitions.

/** `--brand-violet: rgb(176 156 251)` — the hero ground, and `--primary`. */
export const VIOLET = "#b09cfb";
/** `--brand-light: rgb(245 242 240)` — the body ground. Warm, not white. */
export const LIGHT = "#f5f2f0";
/** `--brand-dark: rgb(21 22 23)` — the border colour on every surface. */
export const INK = "#151617";

/** `--background: 240 6% 4%` — the dark ground, a shade below INK. */
export const NIGHT = "#0a0a0b";

// --- the accents ----------------------------------------------------------
//
// Creem spends three, and it spends them as FILLS on whole surfaces — never as
// a text colour on a neutral ground, and never two on one surface.

/** `--brand-peach: rgb(255 190 152)` — buttons, and the second headline line. */
export const PEACH = "#ffbe98";
/** `--brand-green: rgb(78 203 113)` — a positive state, sparingly. */
export const GREEN = "#4ecb71";
/** `--primary-red: #ff6b6b` — the struck-through competitor fees, once. */
export const RED = "#ff6b6b";

// --- the ink ramp on light ------------------------------------------------

export const INK_1 = "#151617"; // --brand-dark, body copy and headlines
export const INK_2 = "#4b5563"; // --fg-disabled, used here as secondary
export const INK_3 = "#6b7280"; // --border-muted / --shadow-muted

// --- the paper ramp on night ----------------------------------------------

export const SKY_1 = "#f5f5f0"; // --fg-default
export const SKY_2 = "#9ca3af"; // --fg-muted
export const SKY_3 = "#4b5563"; // --fg-disabled

/** `--surface-card: #1a1b1c` and `--surface-elevated: #242528`. */
export const CARD_NIGHT = "#1a1b1c";
export const CARD_NIGHT_HI = "#242528";

// --- the extrusion --------------------------------------------------------

/**
 * The named shadow scale, verbatim from the stylesheet. Nothing in the film reads
 * it directly — LIFT below is what the scenes use — but it is the measured
 * evidence those beat-scale numbers are derived from, and deleting it would leave
 * them looking arbitrary.
 *
 * `.shadow-nb-ink-sm` → `2px 2px 0px 0px var(--brand-dark)`, and so on.
 *
 * Every raised surface in this film picks an N from here. The film's own
 * beat-scale sizes (the hero plate, the transition fronts) are extrapolations
 * of the same ramp — the site's assets stop at 8px because they were drawn for
 * 56px chrome, and a 1920×1080 hero needs the same ratio at beat scale.
 */
export const EXTRUDE = {
  /** `shadow-nb-*-1` — a hairline lift; chips at rest. */
  xs: 1,
  /** `shadow-nb-*-sm` — the default on small controls. */
  sm: 2,
  /** `shadow-nb-*-md` — the button at rest. THE canonical value. */
  md: 3,
  /** `shadow-nb-*-lg` — the button on hover. */
  lg: 4,
  /** `shadow-nb-*-xl` */
  xl: 5,
  /** `shadow-nb-*-2xl` — a card. */
  xxl: 6,
  /** `shadow-nb-*-3xl` — a panel; the largest the site ships. */
  xxxl: 8,
} as const;

/*
 * There is deliberately NO beat-scale LIFT ramp here.
 *
 * The site's own ratio is about 7.5% of the object (3px on a ~40px control, 8px
 * on a ~100px card), and it does not hold upward: at 7.5% a 90px chip in a
 * 1920 frame gets a 7px extrusion, which disappears next to its own 4px border.
 * Every surface in this film therefore states its own extrusion next to itself,
 * roughly 11 for a chip or row, 13 for a card inside a panel, 21 for a hero
 * surface, and 64 for the whole frame at a press (derived in `cut.tsx`).
 *
 * A four-value ramp was written first and then used nowhere, because per-surface
 * is what the design actually needs. EXTRUDE above stays as the measured evidence
 * those numbers are reasoned from.
 */

// --- geometry -------------------------------------------------------------

/** `--radius: .75rem`; the site's cards run rounded-xl → rounded-3xl. */
export const RADIUS = { chip: 12, card: 16, panel: 20, hero: 24 } as const;

/** The site draws `border-2` and `border-[3px]`; beat scale doubles it. */
export const STROKE = { chip: 3, card: 4, panel: 5 } as const;

/**
 * THE AXIS. The extrusion offset is always (N, N) — x equals y, so the depth
 * vector points at exactly 45°, down-and-right, on every surface the site
 * ships. Every move in this film that means "press" or "rise" travels on it.
 */
export const AXIS = { x: Math.SQRT1_2, y: Math.SQRT1_2 } as const;

// --- format ---------------------------------------------------------------

export const W = 1920;
export const H = 1080;
export const FPS = 30;
