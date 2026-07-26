// Renders an arbitrary set of frames from one composition using a single bundle.
// Rendering these through `remotion still` one by one re-bundles the project once
// per frame.
//
//   node scripts/render-frames.mjs <compositionId> <frame> [frame ...]
//
// Stills land in scratch-out/<compositionId>/fNNNN.png (gitignored).

import path from "node:path";
import fs from "node:fs/promises";
import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill } from "@remotion/renderer";
import { enableTailwind } from "@remotion/tailwind-v4";

const args = process.argv.slice(2);
const id = args[0];
const frames = args.slice(1).map(Number);
const root = process.cwd();
const outDir = path.resolve("scratch-out", id);

await fs.mkdir(outDir, { recursive: true });

console.log("bundling…");
const serveUrl = await bundle({
  entryPoint: path.join(root, "src/remotion/index.ts"),
  webpackOverride: (config) =>
    enableTailwind({
      ...config,
      resolve: {
        ...config.resolve,
        alias: {
          ...(config.resolve?.alias ?? {}),
          "@": path.join(root, "src"),
        },
      },
    }),
});

const composition = await selectComposition({ serveUrl, id, inputProps: {} });
console.log(`${id}: ${composition.durationInFrames}f @ ${composition.fps}fps`);

for (const frame of frames) {
  const output = path.join(outDir, `f${String(frame).padStart(4, "0")}.png`);
  await renderStill({
    composition,
    serveUrl,
    output,
    frame,
    inputProps: {},
    chromiumOptions: { gl: "angle" },
    overwrite: true,
  });
  console.log("  ", output);
}
