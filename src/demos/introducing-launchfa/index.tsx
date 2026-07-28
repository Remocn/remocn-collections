/**
 * Registry entry for the LaunchFast sponsor spot.
 *
 * This folder is a STANDALONE Remotion project — it has its own package.json,
 * tsconfig and `src/index.ts` that calls `registerRoot`, so remocn studio can
 * open and render it on its own. That entry point is deliberately NOT imported
 * here: the parent repo reaches past it, straight to the composition component,
 * so the film can also appear in this repo's demo list without either project
 * having to know about the other.
 *
 * Its dependency versions are pinned to exactly this repo's (remotion and every
 * `@remotion/*` at 4.0.481, react 19.2.3), and it carries no nested
 * `node_modules` — a second copy of `remotion` inside a bundle that already has
 * one gives every hook its own React context, and `useCurrentFrame` in the
 * nested copy would sit at 0 forever. It resolves upward to this repo instead.
 *
 * 1920x1080, unlike the 1280x720 house default — see `width`/`height` on the
 * entry in ../index.ts.
 */
export { Main as IntroducingLaunchfaDemo, LAUNCHFA_DURATION as INTRODUCING_LAUNCHFA_DURATION } from "./src/Main";
