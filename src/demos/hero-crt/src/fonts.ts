import { loadFont as loadMono } from "@remotion/google-fonts/GeistMono";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";

// Manrope + Geist Mono, the pair every film in this series uses.
const { fontFamily: MANROPE } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "600", "700"],
});
const { fontFamily: GEIST_MONO } = loadMono("normal", {
  subsets: ["latin"],
  weights: ["400", "500"],
});

// The remocn typography components read `--font-geist-sans` off the composition
// root; bind Manrope to it there or they silently fall back to the system face.
export const SANS_VAR = MANROPE;

export const SANS = `${MANROPE}, -apple-system, BlinkMacSystemFont, sans-serif`;
export const MONO = `${GEIST_MONO}, ui-monospace, SFMono-Regular, monospace`;
