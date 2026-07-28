// Representative frame per demo, shared by generate-thumbnails.mjs and
// generate-og.mjs. Defaults to the demo's mid frame; override where the mid
// frame lands on a dark cut. Refresh against `npx remotion compositions`
// when durations change.
export const FRAMES = {
  // the NEON lockup fully assembled on the lit aurora field
  "sponsor-neon": 100,
  // the whole window, transcript resolved, preview playing the film itself
  "introducing-remocn-studio": 800,
  "ai-and-social": 755,
  "shadcn-aria": 412,
  "agent-skill": 545,
  "sponsor-reui": 100,
  "llms-txt": 450,
  "llms-txt-variants": 112,
  "remocn-ui": 580,
  "introducing-nextjs": 260,
  "introducing-prisma": 1243,
  "introducing-vercel": 240,
  "introducing-shadcn-typeset": 620,
  "introducing-videorc": 690,
  "remocn-icons": 455,
  "remocn-icons-3d": 1285,
  "remocn-icons-onetake": 340,
  "remocn-new-logo": 300,
  "sponsor-canadian-ai": 470,
  "introducing-tenkit": 182,
  "sponsor-shadcn-ui-kit": 112,
  "sponsor-gramotion": 110,
  "shieldcn-plus": 500,
  "introducing-shadcn": 1089,
  "sponsor-orcdev": 241,
  "sponsor-reactbits": 193,
  "new-transitions": 300,
  "introducing-remocn": 506,
  "sponsor-shieldcn": 208,
  "paper-shaders": 492,
  "shieldcn": 612,
  "sponsor-ln": 99,
  "shadcn-ui": 454,
  "skill-changelog": 312,
  "tegami": 747,
  "fonttrio": 372,
  "render-sdk": 309,
  "agent-skills": 700,
  "typography": 408,
  "perf-guards": 330,
  "batchwork": 240,
  "chat-changelog": 346,
  "changelog": 240,
  "signup-flow": 115,
};

// Demos that do not use the 1280x720 house stage. Both generators derive their
// --scale from this so every thumbnail still lands on 640x360 and every OG
// image on 1200x675, whatever the composition's native size. Empty today —
// every demo here is 1280x720 — but the generators go through `widthOf`, so
// the next off-stage demo only needs an entry.
export const WIDTHS = {};

export const DEFAULT_WIDTH = 1280;
export const widthOf = (id) => WIDTHS[id] ?? DEFAULT_WIDTH;
