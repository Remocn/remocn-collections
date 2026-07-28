import { loadFont } from "@remotion/google-fonts/Inter";

/**
 * launchfa.st sets `font-family: 'Inter'` with a metric-matched local fallback
 * and ships 400 / 500 / 600. Nothing in this film needs a seventh weight.
 *
 * `@remotion/google-fonts` files its own delayRender, so the render will not
 * start on a fallback face — unlike a bare module-scope `loadFont` from
 * `@remotion/fonts`, which resolves before any composition mounts.
 */
const { fontFamily, waitUntilDone } = loadFont("normal", {
  weights: ["400", "500", "600"],
  subsets: ["latin"],
});

export const INTER = fontFamily;
export const interReady = waitUntilDone;
