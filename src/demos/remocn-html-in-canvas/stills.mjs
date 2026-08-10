// Scattered stills from one bundle.
//
// `render.mjs --sequence` only takes a contiguous range, and checking a film
// means looking at frame 30 and frame 1600, not everything between. Same
// chromeMode/gl as the real render — on the default `headless-shell` every
// canvas component silently takes its CSS fallback and the still lies.
//
//   node stills.mjs 30 100 210 330 --dir out/chk --scale 0.5

import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";
import { bundle } from "@remotion/bundler";
import {
  ensureBrowser,
  renderStill,
  selectComposition,
} from "@remotion/renderer";

const root = path.dirname(fileURLToPath(import.meta.url));
const CHROME_MODE = "chrome-for-testing";
const GL = "angle";

const flag = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i !== -1 && i + 1 < process.argv.length ? process.argv[i + 1] : fallback;
};

const frames = process.argv
  .slice(2)
  .filter((a) => /^\d+$/.test(a))
  .map(Number);

const dir = path.resolve(root, flag("dir", "out/chk"));
const scale = Number(flag("scale", 0.5));

if (frames.length === 0) {
  console.error("usage: node stills.mjs <frame> [frame…] [--dir d] [--scale s]");
  process.exit(1);
}

await ensureBrowser({ chromeMode: CHROME_MODE });
mkdirSync(dir, { recursive: true });

console.log("Bundling…");
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const composition = await selectComposition({
  serveUrl,
  id: "Main",
  inputProps: {},
  chromeMode: CHROME_MODE,
  chromiumOptions: { gl: GL },
});
console.log(
  `Main: ${composition.durationInFrames} frames (${(
    composition.durationInFrames / composition.fps
  ).toFixed(1)}s)`,
);

let support = null;
for (const frame of frames) {
  const output = path.join(dir, `f${String(frame).padStart(4, "0")}.png`);
  await renderStill({
    serveUrl,
    composition,
    output,
    frame,
    scale,
    overwrite: true,
    chromeMode: CHROME_MODE,
    chromiumOptions: { gl: GL },
    onBrowserLog: (log) => {
      if (log.text.includes("html-in-canvas")) support = log.text;
    },
  });
  console.log(`  ${output}`);
}
if (support) console.log(`browser: ${support}`);
