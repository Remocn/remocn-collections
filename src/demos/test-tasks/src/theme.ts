import { loadFont as loadHeading } from "@remotion/google-fonts/Manrope";
import { loadFont as loadSans } from "@remotion/google-fonts/Geist";
import { loadFont as loadMono } from "@remotion/google-fonts/GeistMono";

// The three faces the app actually serves (app/layout.tsx): Manrope is
// --font-heading, Geist is --font-sans, Geist Mono carries every path,
// command and diff.
const { fontFamily: HEADING_FAMILY } = loadHeading("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "600", "700"],
});
const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "600"],
});
const { fontFamily: MONO_FAMILY } = loadMono("normal", {
  subsets: ["latin"],
  weights: ["400", "500"],
});

export const HEADING = `${HEADING_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;
export const SANS = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;
export const MONO = `${MONO_FAMILY}, ui-monospace, SFMono-Regular, monospace`;

// ---------------------------------------------------------------------------
// Palette — read off remocn-studio's app/globals.css `.dark` block and
// converted from oklch. The app's own --background token is stock shadcn
// zinc-950 (#09090b); the FILM's stage is the remocn.dev brand obsidian
// (#141318) its comment points at. Keeping the two a hair apart is what
// makes the window read as a window sitting on a stage.
// ---------------------------------------------------------------------------

/** the film's stage — remocn.dev warm obsidian */
export const STAGE = "#141318";

/** the app window's own background — oklch(0.141 0.005 285.823) */
export const APP_BG = "#09090b";
/** --card / --popover / --sidebar — oklch(0.21 0.006 285.885) */
export const SURFACE = "#18181b";
/** --muted / --secondary / --accent — oklch(0.274 0.006 286.033) */
export const MUTED_SURFACE = "#27272a";
/** --code — oklch(0.16 0.008 290) */
export const CODE_BG = "#0d0d11";

/** --foreground — oklch(0.985 0 0) */
export const INK = "#fafafa";
/** --muted-foreground — oklch(0.705 0.015 286.067) */
export const MUTED = "#9f9fa9";
export const FAINT = "rgba(250,250,250,0.42)";

/** --border: oklch(1 0 0 / 10%) */
export const BORDER = "rgba(255,255,255,0.1)";
/** --input: oklch(1 0 0 / 15%) */
export const INPUT_BORDER = "rgba(255,255,255,0.15)";
/** the app's input surface — bg-input/50 */
export const INPUT_BG = "rgba(255,255,255,0.075)";

/** --sidebar-primary — oklch(0.715 0.143 215.221). The ONE accent. */
export const CYAN = "#00b8db";
/** --primary — oklch(0.45 0.085 224.283), the button fill */
export const PRIMARY = "#005f78";
/** --primary-foreground — oklch(0.984 0.019 200.873) */
export const PRIMARY_INK = "#ecfeff";

/** --destructive — oklch(0.704 0.191 22.216) */
export const RED = "#ff6467";
/** activity dot, state "done" — tailwind emerald-500 */
export const GREEN = "#10b981";
/** activity dot, state "running" — tailwind amber-500 */
export const AMBER = "#f59e0b";

// Radius scale, derived the way @theme inline derives it from --radius 0.625rem.
export const R_LG = 10; // rounded-lg  (0.625rem)
export const R_XL = 14; // rounded-xl  (0.875rem)
export const R_2XL = 18; // rounded-2xl (1.125rem)
export const R_3XL = 22; // rounded-3xl (1.375rem) — chat bubbles
export const R_4XL = 26; // rounded-4xl (1.625rem) — cards, the composer

export const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
