/**
 * efferd's own faces, confirmed off the served `<html class>`:
 *   --font-sans   → Geist        (body, UI, everything inside a block)
 *   --font-mono   → Geist Mono   (the install line)
 *   --font-outfit → Outfit       (applied through `.font-heading`)
 *
 * Loaded through @remotion/google-fonts, which registers its own delayRender —
 * safe at module scope, unlike @remotion/fonts' local loadFont. `fontsReady`
 * is still exported so stills can hold the render until the faces resolve
 * instead of screenshotting the fallback.
 */
import { loadFont as loadGeist } from "@remotion/google-fonts/Geist";
import { loadFont as loadGeistMono } from "@remotion/google-fonts/GeistMono";
import { loadFont as loadOutfit } from "@remotion/google-fonts/Outfit";

const geist = loadGeist("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "600", "700"],
});
const geistMono = loadGeistMono("normal", {
  subsets: ["latin"],
  weights: ["400", "500"],
});
const outfit = loadOutfit("normal", {
  subsets: ["latin"],
  weights: ["500", "600", "700"],
});

/** Body / UI face. */
export const sans = geist.fontFamily;
/** The install line. */
export const mono = geistMono.fontFamily;
/** `.font-heading` — every headline in the film. */
export const heading = outfit.fontFamily;

export const fontsReady = () =>
  Promise.all([
    geist.waitUntilDone(),
    geistMono.waitUntilDone(),
    outfit.waitUntilDone(),
  ]);
