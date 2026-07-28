import { SANS } from "./theme";

/**
 * Measure a run of text at a given face, in px.
 *
 * Needed by any lockup that reveals its wordmark from behind a clip: the row's
 * layout width never changes (a `clipPath` hides pixels, it does not change the
 * box), so a half-revealed lockup would sit at the FINAL lockup's optical
 * centre with a large empty gap beside the mark. Knowing the wordmark's width
 * lets the group be translated by half of whatever is still hidden, so the
 * VISIBLE part stays centred throughout the reveal.
 *
 * The alternative — animating the container's width — is worse: it re-lays out
 * the row every frame and drags the glyphs across fractional pixels, which is
 * the single jerkiest thing a lockup animation can do.
 *
 * Falls back to a rough advance-width estimate during SSR, where there is no
 * canvas. That path only affects the first paint in the Studio, never a render.
 */
export const measureText = (
  text: string,
  size: number,
  weight: number,
  /** letter-spacing in em, matching the CSS value */
  tracking = 0,
): number => {
  const fallback = text.length * size * 0.55;
  if (typeof document === "undefined") return fallback;
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return fallback;
  ctx.font = `${weight} ${size}px ${SANS}`;
  return ctx.measureText(text).width + text.length * tracking * size + 2;
};
