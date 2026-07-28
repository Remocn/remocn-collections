/**
 * Registry entry for the LaunchFast introducing film.
 *
 * This folder is a STANDALONE Remotion project — its own package.json,
 * tsconfig and `src/index.ts` calling `registerRoot`, so remocn studio can open
 * and render it on its own. That entry point is deliberately NOT imported here:
 * the parent repo reaches past it, straight to the composition component, so
 * the film appears in this repo's demo list without either project having to
 * know about the other.
 *
 * Two things keep that dual life working, and both are easy to undo:
 *
 * NO NESTED `node_modules`. Dependency versions are pinned to exactly this
 * repo's (remotion and every `@remotion/*` at 4.0.481, react 19.2.3) and
 * resolve upward. A second copy of `remotion` inside a bundle that already has
 * one gives every hook its own React context, and `useCurrentFrame` in the
 * nested copy sits at 0 forever — a still film with no error.
 *
 * NO `staticFile`. The provider marks are inlined as data URIs in
 * `src/providers.ts`, because `staticFile` resolves against whichever project's
 * `public/` is serving — which is a different folder depending on who is
 * rendering. `public/logos/` is kept as provenance only.
 *
 * 1920x1080, unlike the 1280x720 house default — see `width`/`height` on the
 * entry in ../index.ts.
 */
export {
  Main as IntroLaunchfastDemo,
  TOTAL as INTRO_LAUNCHFAST_DURATION,
} from "./src/Main";
