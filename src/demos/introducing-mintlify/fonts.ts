/**
 * mintlify.com declares exactly two faces.
 *
 *     font-family: var(--font-inter)   -> everything
 *     .font-paper  -> PaperMono         -> numerals, code, the live counter
 *
 * Inter comes from Google Fonts, which is where their Next build gets it too,
 * so it needs no vendoring and no gate — `@remotion/google-fonts` files its own
 * `delayRender` correctly at module scope.
 *
 * PaperMono is theirs and is on no CDN, so it is inlined as a data URI from the
 * exact woff2 mintlify.com serves. It is the more interesting of the two: it is
 * the face on the live "Agent traffic" odometer in their hero, and it is
 * tabular, which is why their digits roll without the line reflowing. Every
 * numeral and every piece of meta in this film is set in it for the same
 * reason.
 *
 * WHY PAPERMONO IS NOT A MODULE-SCOPE `loadFont`: `@remotion/fonts`' loader at
 * module scope files a `delayRender` before any composition mounts, so its
 * promise dies and the render silently proceeds in the fallback face. The load
 * has to happen inside the tree, and the tree has to be gated on it.
 */

import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { continueRender, delayRender } from "remotion";
import { useEffect, useState } from "react";

import { PAPER_MONO_WOFF2 } from "./fonts.data";

/** Their site uses 400 for body and 500 for headings; nothing heavier. */
const { fontFamily: INTER_FAMILY } = loadInter("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "600"],
});

export const INTER = INTER_FAMILY;
export const PAPER_MONO = "PaperMono";

/**
 * `.mint-*` exist for the remocn text components.
 *
 * They hard-code `var(--font-geist-sans)` on their own span rather than
 * inheriting, and they expose exactly one hook — `className`. So the brand face
 * is reasserted through the one door they leave open. The tracking goes with it
 * because their -0.03em is a Geist number and Inter at Mintlify's display sizes
 * wants a touch more.
 *
 * `.mint-slot` additionally overrides their centring. The swap components pin
 * both phrases with `justify-content: center`, which is right for a title card
 * and wrong inside a sentence: a short word centred in a slot sized for a long
 * one opens a visible hole between it and the word before it. Left-aligning
 * both phrases fixes the left edge and lets the sentence grow rightward, so the
 * only thing that changes on a swap is the word itself.
 */
const CSS = `
@font-face{font-family:${PAPER_MONO};src:url(${PAPER_MONO_WOFF2}) format("woff2");font-weight:400 700;font-style:normal;font-display:block}
.mint-type{font-family:${INTER_FAMILY},sans-serif !important;letter-spacing:-0.032em !important}
.mint-h1{font-family:${INTER_FAMILY},sans-serif !important;letter-spacing:-0.034em !important;text-align:center;line-height:1.05}
.mint-body{font-family:${INTER_FAMILY},sans-serif !important;letter-spacing:-0.018em !important;text-align:left;line-height:1.5}
.mint-slot{font-family:${INTER_FAMILY},sans-serif !important;letter-spacing:-0.032em !important}
.mint-slot>div{justify-content:flex-start !important}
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
 * Gates the tree on PaperMono being usable.
 *
 * The double `requestAnimationFrame` before `continueRender` is load-bearing:
 * without it a single-frame still races the screenshot and captures the
 * fallback face — the font resolves, but the frame was already grabbed.
 */
export const useBrandFonts = (): boolean => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const handle = delayRender("mintlify PaperMono");
    inject();

    const done = () =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setReady(true);
          continueRender(handle);
        }),
      );

    document.fonts
      .load(`400 100px ${PAPER_MONO}`)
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
 * Headline type.
 *
 * Their h1 is Inter 500 at tight tracking — they never go heavier than 600
 * anywhere on the site and never lighter than 400. Sentence case throughout:
 * there is not one uppercase label on mintlify.com.
 */
export const display = (size: number, color: string, weight = 500) =>
  ({
    fontFamily: INTER,
    fontWeight: weight,
    fontSize: size,
    lineHeight: 1.05,
    letterSpacing: size > 70 ? "-0.034em" : "-0.022em",
    color,
  }) as const;

/** Body and label type. */
export const sans = (size: number, color: string, weight = 400) =>
  ({
    fontFamily: INTER,
    fontWeight: weight,
    fontSize: size,
    lineHeight: 1.45,
    letterSpacing: "-0.014em",
    color,
  }) as const;

/**
 * Numerals, code and meta — PaperMono.
 *
 * `tabular-nums` is not decoration here: every counter in the film changes
 * digits while its label stays put, and a proportional comma would shift the
 * whole run by a pixel or two per frame.
 */
export const mono = (size: number, color: string, weight = 400) =>
  ({
    fontFamily: `${PAPER_MONO}, ui-monospace, monospace`,
    fontWeight: weight,
    fontSize: size,
    lineHeight: 1.3,
    letterSpacing: "0.005em",
    fontVariantNumeric: "tabular-nums",
    color,
  }) as const;
