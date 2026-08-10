import { continueRender, delayRender } from "remotion";
import { useEffect, useState } from "react";

import { GASOEK_WOFF2, GEIST_WOFF2 } from "./fonts.data";

/**
 * creem.io declares exactly two @font-face families:
 *
 *     @font-face { font-family: gasoekOne; … }   → `.font-gasoek`, every headline
 *     @font-face { font-family: GeistSans; … }   → `--font-sans`, everything else
 *
 * Gasoek One is the poster face: a single 400 weight with almost no counter,
 * which is why the site never sets a second weight on a headline. Geist ships
 * variable 100–900; the site uses 400 for body and 500/600 for labels.
 *
 * WHY THIS IS NOT A MODULE-SCOPE `loadFont`: `@remotion/fonts`' `loadFont` at
 * module scope files a `delayRender` before any composition mounts, so its
 * promise dies and the render proceeds in the fallback face with no error. The
 * load has to happen inside the tree, and the tree has to be gated on it.
 */
export const GASOEK = "gasoekOne";
export const GEIST = "GeistSans";

const CSS = `
@font-face{font-family:${GASOEK};src:url(${GASOEK_WOFF2}) format("woff2");font-weight:400;font-style:normal}
@font-face{font-family:${GEIST};src:url(${GEIST_WOFF2}) format("woff2");font-weight:100 900;font-style:normal}
`;

let injected = false;

const inject = () => {
  if (injected || typeof document === "undefined") return;
  injected = true;
  const el = document.createElement("style");
  el.textContent = CSS;
  document.head.appendChild(el);
};

/**
 * Gates the whole tree on both faces being ready.
 *
 * The double `requestAnimationFrame` before `continueRender` is load-bearing:
 * without it a single-frame still races the screenshot and captures the
 * fallback face — the fonts resolve, but the frame was already grabbed.
 *
 * Returns `false` until both faces are usable. Render nothing but the ground
 * while it is false; a headline measured in Arial and then re-measured in
 * Gasoek One reflows on the first frame that isn't a still.
 */
export const useBrandFonts = (): boolean => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const handle = delayRender("creem brand fonts");
    inject();

    const done = () => {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setReady(true);
          continueRender(handle);
        }),
      );
    };

    Promise.all([
      document.fonts.load(`400 100px ${GASOEK}`),
      document.fonts.load(`400 100px ${GEIST}`),
      document.fonts.load(`600 100px ${GEIST}`),
    ])
      .then(() => document.fonts.ready)
      .then(done)
      // A missing face must not hang the render past the timeout — ship the
      // frame in the fallback rather than failing the whole job.
      .catch(done);

    return () => continueRender(handle);
  }, []);

  return ready;
};

/**
 * Headline type. One weight, because Gasoek One only has one — emphasis on
 * creem.io comes from SIZE and from switching the whole line to peach, never
 * from a heavier cut (there isn't one; the browser would synthesise it).
 */
export const display = (size: number, color: string) =>
  ({
    fontFamily: GASOEK,
    fontWeight: 400,
    fontSize: size,
    lineHeight: 0.94,
    color,
    // Gasoek One's sidebearings are already tight; the site adds
    // `tracking-tight` (-0.025em) on its largest headlines only.
    letterSpacing: size > 90 ? "-0.02em" : undefined,
  }) as const;

/** Body / label type. */
export const sans = (size: number, color: string, weight = 400) =>
  ({
    fontFamily: GEIST,
    fontWeight: weight,
    fontSize: size,
    lineHeight: 1.35,
    color,
  }) as const;

/** The site renders code in `--font-mono`, which is the system mono stack. */
export const mono = (size: number, color: string, weight = 400) =>
  ({
    fontFamily:
      'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
    fontWeight: weight,
    fontSize: size,
    lineHeight: 1.55,
    color,
  }) as const;
