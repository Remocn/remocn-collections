/**
 * ===========================================================================
 * The register — read off launchfa.st, not eyeballed
 * ===========================================================================
 *
 * Every colour below is a custom property from the site's own compiled
 * stylesheet (`/_astro/UrlReplacer.*.css`). The important fact about this brand
 * is that it does not have a colour:
 *
 *     --color-branding: #000;   --color-launchfast: #000;
 *
 * The favicon is served as `purple-icon.png` and decodes to pure black and
 * white — the purple is a filename. Anyone who calls LaunchFast a purple brand
 * read the URL instead of the asset.
 *
 * There is exactly ONE chromatic class in the whole homepage markup:
 * `text-amber-500` on the five-star rating. This film spends that amber once,
 * on the same thing, in the CTA.
 *
 * Which leaves the film with a design problem and its own answer: a product
 * whose entire pitch is "bring your own provider" has no colour because the
 * COLOUR IS WHAT YOU PLUG INTO IT. Every hue on screen belongs to somebody
 * else's brand — Stripe, Supabase, Cloudflare, PostHog — and the board they
 * sit in stays black and white. See `providers.ts`.
 */

// --- the ground -----------------------------------------------------------

export const PAPER = "#ffffff"; // --color-background
export const INK = "#0a0a0a"; // --color-foreground
export const SIDEBAR = "#fafafa"; // --color-sidebar
export const MUTED_BG = "#f5f5f5"; // --color-muted
export const SOFT = "#e5e5e5"; // --color-soft
export const MUTED = "#737373"; // --color-muted-foreground

/** ink-on-paper ramp */
export const INK_1 = "#0a0a0a";
export const INK_2 = "#404040";
export const INK_3 = "#737373";
export const INK_4 = "#a3a3a3";

/** paper-on-ink ramp (the same ramp read from the other side) */
export const SKY_1 = "#fafafa";
export const SKY_2 = "#a3a3a3";
export const SKY_3 = "#6b6b6b";
export const SKY_4 = "#3d3d3d";

/** the one accent the brand actually owns — amber-500, on stars, once */
export const AMBER = "#f59e0b";

/** wires read as failure only in the teardown beat */
export const BREAK = "#dc2626";

/**
 * The mark's disc in the reveal.
 *
 * NOT a brand value. LaunchFast's disc is `#000` — `--color-branding` and
 * `--color-launchfast` both resolve to it, and the film's whole design thesis
 * is that a product selling "bring your own provider" has no colour of its own
 * because the colour is whatever you plug in. A red disc contradicts both, and
 * it also spends chroma the cut had reserved for exactly one moment (the amber
 * star rating). Kept as its own token rather than inlined so reverting is one
 * line: put `INK` back on `discColor` in `scenes/reveal.tsx`.
 */
export const MARK_RED = "#dc2626";

// --- texture --------------------------------------------------------------

/**
 * `border-dotted` is on the header and every card on launchfa.st. On a
 * monochrome page it is the only texture the brand has, so this film promotes
 * it from a border style to the ground itself: a dot lattice.
 *
 * The lattice is the same object on both grounds and reads as two different
 * things — graph paper on white, a starfield on black. That double reading is
 * what earns the film's paper -> ink travel: the desk becomes the sky without
 * changing the drawing.
 */
export const LATTICE_STEP = 34;
export const LATTICE_DOT = 2;
export const latticeInk = "rgba(10,10,10,0.16)";
export const latticeSky = "rgba(250,250,250,0.20)";

export const hairInk = (a = 1) => `rgba(10,10,10,${0.16 * a})`;
export const hairSky = (a = 1) => `rgba(250,250,250,${0.22 * a})`;

// --- the axis -------------------------------------------------------------

/**
 * THE FIND. The mark, traced off the favicon, is four shapes: a rocket in a
 * black disc plus three separate speed streaks trailing its lower left. Every
 * scanline of every streak steps exactly -1px in x per +1px in y — they are
 * 45-degree slashes.
 *
 * So the logo is an object plus its own motion blur, and the brand had a
 * travel direction before it had any motion. This film gives that direction a
 * job by contrasting it with its opposite:
 *
 *   AXIS_WORK   0deg   — horizontal. Plumbing. Sideways, heavy, accumulating.
 *   AXIS_LAUNCH -45deg — the exhaust axis. Fast, exponential, leaving.
 *
 * The product is the rotation between them. See MOTION.md.
 */
export const AXIS_DEG = -45;
export const AXIS_RAD = (AXIS_DEG * Math.PI) / 180;
/** unit vector up-and-to-the-right */
export const AXIS = { x: Math.cos(AXIS_RAD), y: Math.sin(AXIS_RAD) } as const;

/** travel `d` px along the exhaust axis */
export const alongAxis = (d: number) =>
  `translate(${d * AXIS.x}px, ${d * AXIS.y}px)`;

// --- type -----------------------------------------------------------------

/**
 * Inter 400/500/600, sentence case. The site sets the wordmark at 600 /
 * -0.025em; nothing else in this film tracks its letters, and nothing is
 * uppercased — LaunchFast's own page never does either.
 */
export const SANS = 'Inter, -apple-system, BlinkMacSystemFont, sans-serif';
export const MONO =
  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

export const DISPLAY = 108;
export const H1 = 76;
export const H2 = 54;
export const H3 = 40;
export const BODY = 28;
export const SMALL = 22;
export const TINY = 18;

export const LH_TIGHT = 1.06;
export const LH_SNUG = 1.25;
export const LH_BODY = 1.5;

/** --radius-lg / --radius-xl / --radius-2xl */
export const R_MD = 6;
export const R_LG = 8;
export const R_XL = 12;
export const R_2XL = 16;

// --- stage ----------------------------------------------------------------

export const W = 1920;
export const H = 1080;
export const FPS = 30;
