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
//   node render.mjs --scale 1                  → out/hero-crt.mp4  (h264)
//   node render.mjs --scale 1 --codec vp9      → out/hero-crt.webm
//   node render.mjs --frames 0-120             → just that range
//   node render.mjs --sequence --scale 1 --frames 40-60   → stills for checking
//
// The landing page wants BOTH containers in one <video>: VP9/WebM is roughly
// half the bytes at the same quality and every evergreen browser but Safari
// takes it, and the h264/mp4 is what Safari falls back to.
//
// `--scale 1` matters here. The default below is 2, which is right for a film
// being downscaled on delivery, but this composition is authored at exactly the
// size it ships at — and `crt-screen`'s phosphor mask is measured in DEVICE
// pixels (`gl_FragCoord.x`), so rendering at 2x and scaling back down halves
// the triad pitch and turns the mask into grey mush.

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
const codec = flag("codec") ?? "h264";
const out = flag("out") ?? path.join(root, "out", "hero-crt.mp4");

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
  const target = out.replace(/\.(mp4|webm)$/, codec === "vp9" ? ".webm" : ".mp4");
  mkdirSync(path.dirname(target), { recursive: true });
  await renderMedia({
    serveUrl,
    composition,
    codec,
    outputLocation: target,
    frameRange,
    scale,
    // NOT cosmetic, and not just saved bytes. Remotion writes a silent track by
    // default, and here it came out 58ms LONGER than the video (6.0587s vs
    // 6.000s) — a <video loop> loops on the longest stream, so every cycle held
    // the last frame for two frames' worth of time and hitched at exactly the
    // seam the composition is built to make invisible. A muted render has one
    // stream and loops on the picture.
    muted: true,
    // crf 15 is a mastering setting — right for a film that will be re-encoded
    // downstream, wasteful for a file a browser downloads before the hero can
    // paint. 21/32 is visually clean on this picture (its noise is structured
    // phosphor and scanlines, which both survive far better than film grain)
    // and lands the 6s loop in the low hundreds of KB.
    ...(codec === "vp9" ? { crf: 32 } : { crf: 21, x264Preset: "slower" }),
    jpegQuality: 95,
    chromeMode: CHROME_MODE,
    chromiumOptions: { gl: GL },
    onBrowserLog,
    onProgress: ({ progress }) =>
      process.stdout.write(`\r  ${Math.round(progress * 100)}%   `),
  });
  console.log(`\nRendered → ${target}`);
}
