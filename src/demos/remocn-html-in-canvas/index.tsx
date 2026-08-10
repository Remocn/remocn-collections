/**
 * Registry entry for the html-in-canvas release film.
 *
 * This folder is a STANDALONE Remotion project — its own package.json,
 * tsconfig and `src/index.ts` calling `registerRoot`, so remotion studio can
 * open and render it on its own. That entry point is deliberately NOT imported
 * here: the parent repo reaches past it, straight to the composition
 * component, so the film appears in this repo's demo list without either
 * project having to know about the other.
 *
 * Two things keep that dual life working, and both are easy to undo:
 *
 * NO NESTED `node_modules`. Dependency versions are pinned to exactly this
 * repo's (remotion and every `@remotion/*` at 4.0.481, react 19.2.3) and
 * resolve upward. A second copy of `remotion` inside a bundle that already has
 * one gives every hook its own React context, and `useCurrentFrame` in the
 * nested copy sits at 0 forever — a still film with no error.
 *
 * NO `staticFile`. Nothing here loads from `public/`: the fonts come from
 * `@remotion/google-fonts` and every mark is drawn, so there is no path that
 * resolves against whichever project's `public/` happens to be serving.
 *
 * 1920x1080, unlike the 1280x720 house default — see `width`/`height` on the
 * entry in ../index.ts.
 *
 * ONE CAVEAT THAT IS NOT A BUG. Every canvas component in this film needs
 * Chrome 149+, which Remotion only ships under
 * `chromeMode: "chrome-for-testing"`. In this repo's studio, and under the
 * default `headless-shell`, each one takes its documented CSS fallback instead
 * — the film plays, nothing errors, and the treatments read as a stylesheet
 * approximation rather than real pixel work. Render it from inside this folder
 * (`bun run render`, which sets the chrome mode) to see what it actually is.
 */
export { Main as HtmlInCanvasDemo, MAIN_DURATION as HTML_IN_CANVAS_DURATION } from "./src/Main";
