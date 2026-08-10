// Render script.
//
// html-in-canvas needs Chrome 149+, and Remotion only ships that under
// `chromeMode: "chrome-for-testing"`. The default `headless-shell` has no
// `drawElementImage`, so every canvas component silently takes its CSS fallback
// and the film comes out looking like a stylesheet — with no error anywhere.
// Verified on this project: htmlInCanvasSupported=true on Chrome for Testing 149.
//
// Node render APIs ignore remotion.config.ts entirely, so gl and chromeMode are
// declared here rather than assumed.
//
//   node render.mjs                    → out/html-in-canvas.mp4
//   node render.mjs --frames 0-120     → just that range
//   node render.mjs --sequence --scale 1 --frames 300-340   → stills for checking

import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";
import { bundle } from "@remotion/bundler";
import {
  ensureBrowser,
  renderFrames,
  renderMedia,
  selectComposition,
} from "@remotion/renderer";

const root = path.dirname(fileURLToPath(import.meta.url));
const CHROME_MODE = "chrome-for-testing";
const GL = "angle";

const flag = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  if (i !== -1 && i + 1 < process.argv.length) return process.argv[i + 1];
  const eq = process.argv.find((a) => a.startsWith(`--${name}=`));
  return eq ? eq.slice(name.length + 3) : undefined;
};
const has = (name) => process.argv.some((a) => a === `--${name}`);

const scale = Number(flag("scale") ?? 2);
const range = flag("frames");
const frameRange = range
  ? range.includes("-")
    ? range.split("-").map(Number)
    : Number(range)
  : undefined;
const out = flag("out") ?? path.join(root, "out", "pixelate-region.mp4");

await ensureBrowser({ chromeMode: CHROME_MODE });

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
  ).toFixed(1)}s) at scale ${scale}`,
);

const onBrowserLog = (log) => {
  if (log.text.includes("html-in-canvas")) console.log("  browser:", log.text);
};

if (has("sequence")) {
  const dir = flag("dir") ?? path.join(root, "out", "frames");
  mkdirSync(dir, { recursive: true });
  await renderFrames({
    serveUrl,
    composition,
    outputDir: dir,
    imageFormat: "png",
    frameRange,
    scale,
    chromeMode: CHROME_MODE,
    chromiumOptions: { gl: GL },
    onStart: () => undefined,
    onFrameUpdate: () => undefined,
    onBrowserLog,
  });
  console.log(`Frames → ${dir}`);
} else {
  mkdirSync(path.dirname(out), { recursive: true });
  await renderMedia({
    serveUrl,
    composition,
    codec: "h264",
    outputLocation: out,
    frameRange,
    scale,
    crf: 15,
    x264Preset: "slower",
    jpegQuality: 95,
    chromeMode: CHROME_MODE,
    chromiumOptions: { gl: GL },
    onBrowserLog,
    onProgress: ({ progress }) =>
      process.stdout.write(`\r  ${Math.round(progress * 100)}%   `),
  });
  console.log(`\nRendered → ${out}`);
}
