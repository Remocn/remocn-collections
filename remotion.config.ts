// See all configuration options: https://remotion.dev/docs/config
// Each option also is available as a CLI flag: https://remotion.dev/docs/cli

// Note: When using the Node.JS APIs, the config file doesn't apply. Instead, pass options directly to the APIs

import path from "path";
import { Config } from "@remotion/cli/config";
import { enableTailwind } from "@remotion/tailwind-v4";

Config.setVideoImageFormat("jpeg");

// Several demos draw with raw WebGL (sponsor-neon's aurora, the @paper-design
// shader wrappers) and those canvases come out black under the default renderer
// in headless Chromium. Setting it here means `--gl=angle` no longer has to be
// remembered on every render and still command.
// Node APIs (scripts/render-frames.mjs, render-thumbs.mjs) do NOT read this
// file — they pass `chromiumOptions: { gl: "angle" }` themselves.
Config.setChromiumOpenGlRenderer("angle");

// Remotion's bundler uses its own webpack, which does not read the tsconfig
// `@/*` path alias. Register it so the composition tree (Root.tsx -> @/demos
// -> @/lib, @/components/remocn) resolves in Studio and CLI renders.
// Tailwind is enabled on top so real shadcn/ui components (src/components/ui)
// render inside compositions.
Config.overrideWebpackConfig((config) =>
  enableTailwind({
    ...config,
    resolve: {
      ...config.resolve,
      alias: {
        ...(config.resolve?.alias ?? {}),
        "@": path.join(process.cwd(), "src"),
      },
    },
  }),
);
