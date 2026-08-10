// Component-free tiktok metadata. The /tiktok list page (and anything that
// only needs titles) imports this instead of ./index to keep compositions out
// of its bundle. ./index re-attaches the composition components.
export type TiktokCatalogEntry = {
  id: string;
  title: string;
  description: string;
};

export const tiktokCatalog: TiktokCatalogEntry[] = [
  {
    id: "ae-01-liquid-metal",
    title: "AE-01 — Liquid Metal",
    description:
      "This is not After Effects, ep. 1: full-bleed liquid-metal chrome with the hook line condensing out of it, a hard cut to the 5-line React scene in a glass code block, a typed install command, and a warp-dissolve that floods the metal back for a perfect loop.",
  },
  {
    id: "ae-02-tv-power-off",
    title: "AE-02 — TV Power Off",
    description:
      "This is not After Effects, ep. 2: the hook line itself is the screen — a full-frame type poster that tv-power-off collapses to a line, a dot, black; glass code reveal, and the TV powers back on in reverse onto the Remocn lockup.",
  },
  {
    id: "rc-01-apple-keynote",
    title: "RC-01 — Apple Keynote",
    description:
      "Recreations, ep. 1: the tech-keynote title sequence, style-of — enormous white phrases resolving from blur on pure black, one at a time on the same optical center, closing on the Remocn lockup with the two component names in mono.",
  },
  {
    id: "rc-02-stripe-gradient",
    title: "RC-02 — Stripe Gradient",
    description:
      "Recreations, ep. 2: the fintech-landing mesh gradient, style-of — a slow pastel-to-electric field behind self-aware copy, a white wash, and the bare Remocn lockup on the same still-drifting field; the shader clock runs a full cosine cycle so the loop is literally seamless.",
  },
  {
    id: "ae-03-matrix-headline",
    title: "AE-03 — Matrix Headline",
    description:
      "This is not After Effects, ep. 3: the headline opens mid-decode — unreadable churn locking left-to-right into \"zero plugins, just React\", two RGB bursts, a glass code reveal, and the line scrambling back apart before the lockup settles in.",
  },
  {
    id: "ae-04-smoke-transition",
    title: "AE-04 — Smoke Transition",
    description:
      "This is not After Effects, ep. 4: a static indigo hero gets eaten by smoke and clears onto a completely different orange world — then the glass reveal shows the whole thing is one presentation prop, and the smoke rolls again onto the lockup.",
  },
  {
    id: "rc-03-ios-unlock",
    title: "RC-03 — iOS Unlock",
    description:
      "Recreations, ep. 3: the phone-unlock home screen, style-of — a 4×6 grid of neutral tiles arriving in a diagonal spring wave over a warm mesh wallpaper, line icons drawing in after each tile settles, and the lockup on the same ground.",
  },
  {
    id: "tut-01-five-transitions",
    title: "TUT-01 — 5 expensive transitions",
    description:
      "Micro-tutorials, ep. 1: five live transition demos — zoom-blur, focus-pull, push-through, smoke-dissolve, whip-pan — over one constant grain backdrop with the same two cards every time, so the only variable is the cut; recap, CTA, lockup.",
  },
  {
    id: "ae-05-handwrite",
    title: "AE-05 — Handwrite",
    description:
      "This is not After Effects, ep. 5: a hand already mid-stroke writes \"Remotion\" on a breathing paper sheet, an ink underline sweeps under it, hard cut to the real Handwrite API, and a page turn onto a fresh sheet signed with the lockup in ink.",
  },
  {
    id: "rc-04-the-matrix",
    title: "RC-04 — The Matrix",
    description:
      "Recreations, ep. 4: the green code rain, style-of — dense falling glyph columns with burning leading edges; lines lock out of the churn (\"wake up\"), the field dims under the gag decode — it's just useCurrentFrame() — and the rain never stops, so the loop is invisible.",
  },
  {
    id: "eng-01-rate-transition",
    title: "ENG-01 — Rate this transition 1–10",
    description:
      "Engagement bait, ep. 1: one ripple-zoom, three times, nothing else — amber, deep-blue and chrome liquid metal traded with identical hits so the viewer can study the cut; the third ripple lands back on the frame-0 amber and the restart reads as a fourth hit.",
  },
  {
    id: "tut-02-stop-hard-cuts",
    title: "TUT-02 — Stop using hard cuts",
    description:
      "Micro-tutorials, ep. 2: the same two scenes joined three ways — a hard cut that reads as a mistake, a focus-pull that reads as intent, a ripple-zoom that reads as a moment — on one unchanging mesh ground; recap stack, lockup.",
  },
  {
    id: "ae-06-metaballs",
    title: "AE-06 — Metaballs",
    description:
      "This is not After Effects, ep. 6: four gooey blobs in two saturated colors merging and tearing apart full-bleed, the hook line sitting low and small while the visual carries four seconds alone — hard cut to the 5-line React scene in a glass code block, a typed install command, and a particle-dissolve that scatters the reveal into shimmering dust and re-forms the field under the lockup for a perfect loop.",
  },
  {
    id: "eng-02-ae-premiere-or-code",
    title: "ENG-02 — AE, Premiere, or code?",
    description:
      "Engagement bait, ep. 2: a faceted gem full of slow jewel-tone smoke that reads as a paid template, \"How was this made?\" built letter-by-letter over it, three lettered option cards sliding in one per beat — the stack falls away in reverse, a hard cut slams a huge \"NO\" on black, and a focus-pull lands back on the opening bloom for a perfect loop.",
  },
  {
    id: "rc-05-1994-vhs",
    title: "RC-05 — 1994 VHS",
    description:
      "Recreations, ep. 5: a crisp modern gradient hero plays clean for a second and a half — then the tape slams on: chroma bleed, uneven tracking, scan lines, a blinking off-beat REC and a camcorder timestamp; curved CRT glass pushes in on top, and the tape tears itself apart in a glitch cut onto the lockup while the noise crescendos to its peak on the last frame, so the loop reads as the tape rewinding.",
  },
  {
    id: "tut-03-three-text-animations",
    title: "TUT-03 — 3 text animations",
    description:
      "Micro-tutorials, ep. 3: one headline in the same weight, size and position throughout — held dead still as a baseline, then animated three ways (blur resolve, per-letter rise, whole-line slide) with identical neutral joins and a fixed label pill, so the only variable is the motion; recap of which mood each buys, then the lockup.",
  },
  {
    id: "ae-07-whip-pan-promo",
    title: "AE-07 — Whip Pan Promo",
    description:
      "This is not After Effects, ep. 7: three fake product screens on one neutral ground — a dashboard landing mid-whip, a number counting, a toggle flipping — joined by whip-pans that alternate direction, then a hard cut to the transition's own source and a last whip onto the lockup, so the restart reads as a four-station circuit rather than a loop point.",
  },
  {
    id: "rc-06-shot-on-iphone",
    title: "RC-06 — Shot on iPhone",
    description:
      "Recreations, ep. 6: the phone-camera-ad end card, style-of — one thin white line at a time on an empty charcoal field, letters drifting together into their tracking on a long-tailed spring, a dim credit far below, and a beat of genuinely empty frame between lines; the whole ad is one component and one prop.",
  },
  {
    id: "eng-03-which-glitch",
    title: "ENG-03 — Which glitch hits harder",
    description:
      "Engagement bait, ep. 3: the same wordmark in the same place for the same 84 frames, three times — RGB channel split, continuous corrupted signal, hard frame-level cuts — with pinned A/B/C corner labels and identical joins so the only variable is the effect; the vote card signs off inside a white blowout that hides the loop.",
  },
  {
    id: "tut-04-fake-a-live-demo",
    title: "TUT-04 — Fake a live demo",
    description:
      "Micro-tutorials, ep. 4: one unbroken take of a rendered signup flow — cursor decelerating into each field, characters filling, spinner resolving into a success toast — with three step labels riding clear of every click; then the argument over the finished screen and a loop that lands back on the opening frame.",
  },
  {
    id: "ae-08-hologram",
    title: "AE-08 — Hologram",
    description:
      "This is not After Effects, ep. 8: a product card already rendered as a projection on frame one — cyan fringe, interlace, two irregular stutters — then the wrapper switches OFF for thirty frames and the same markup sits there flat, which is the entire argument; reveal, install line, and the projection resumes on a continuous flicker phase.",
  },
  {
    id: "rc-07-chat-stream",
    title: "RC-07 — ChatGPT",
    description:
      "Recreations, ep. 7: the assistant thread, style-of — a question typing itself into the composer, the bubble popping into the thread, three dots holding long enough to build the expectation, and an answer streaming word by word on an irregular cadence that starts fast and settles; the answer explains itself and the reveal just confirms it.",
  },
  {
    id: "eng-04-pick-background",
    title: "ENG-04 — Pick my next background",
    description:
      "Engagement bait, ep. 4: four shaders auditioning at once in a 2x2 grid — voronoi, god rays, dithering, metaballs — and a solo that is not a cut but the option's own window opening to the full frame, so the other three are provably still running when the grid returns; then the vote, the promise, and the lockup on the point where all four fields meet.",
  },
  {
    id: "tut-05-anatomy-of-a-demo",
    title: "TUT-05 — Anatomy of a 15s demo",
    description:
      "Micro-tutorials, ep. 5: a fifteen-second product demo played in real time — hook, problem, demo, CTA at 2s, 3s, 7s, 3s — while an editor timeline runs underneath it with segments drawn at those same proportions, so the lesson is the geometry: the demo beat is half the bar, and the playhead never lies about it.",
  },
  {
    id: "ae-09-slot-machine-pricing",
    title: "AE-09 — Slot Machine Pricing",
    description:
      "This is not After Effects, ep. 9: a pricing card whose reels are already turning on frame one, decelerating from an eight-frame flip to a twenty-four — the spin is a chain of the component's one-step flips, not a plugin — landing $49 on $0 with every reel moving, a mechanical kick, and \"free forever\" underneath.",
  },
  {
    id: "rc-08-movie-texting",
    title: "RC-08 — Movie Texting",
    description:
      "Recreations, ep. 8: the film text-message scene — bubbles composited over a dark grainy frame with no phone anywhere, two typing indicators that start and stop without sending, and a reply that lands after the silence has done all the acting; the dread resolves into a bundle-size complaint.",
  },
  {
    id: "tut-06-background-vibe",
    title: "TUT-06 — Background = vibe",
    description:
      "Micro-tutorials, ep. 6: one product card mounted on frame one and never touched again while four shader grounds pass underneath it — calm SaaS, AI, premium, cinematic — every join draining through the film's own vibeless grey, so \"the card never changed\" is proved rather than claimed.",
  },
  {
    id: "eng-05-how-many-frames",
    title: "ENG-05 — How many frames?",
    description:
      "Engagement bait, ep. 5: a headline stopped dead mid-rise, then the same animation at full speed and again six times slower so the character steps can be counted — and an answer derived from the component's own constants rather than asserted, because a quiz film only works if the number is true.",
  },
  {
    id: "ae-10-icons-alive",
    title: "AE-10 — Icons Alive",
    description:
      "This is not After Effects, ep. 10: four Lucide icons on a 52-frame metronome — rocket, heart, flame, zap — each drawing itself and then doing the one thing it knows how to do, fitted to the beat without ever being slowed into something it isn't.",
  },
  {
    id: "tut-07-numbers-alive",
    title: "TUT-07 — Numbers alive",
    description:
      "Micro-tutorials, ep. 7: one value, 12,480, animated three ways in the same place at the same size — counted for metrics, rolled on an odometer for revenue, and spun for the reveal — so the only thing a viewer can compare is the motion.",
  },
  {
    id: "eng-06-8-lines-of-code",
    title: "ENG-06 — 8 lines of code. Believe it?",
    description:
      "Engagement bait, ep. 6: a full-bleed caustics field that looks unmistakably expensive, the claim that it's eight lines of code, and then the eight lines themselves — real, runnable, frosted over the live shader so cause and effect share the frame — counted to 8 and cleared; the shader clock runs a cosine so frame 360 is frame 0.",
  },
  {
    id: "ae-11-god-rays",
    title: "AE-11 — God Rays",
    description:
      "This is not After Effects, ep. 11: one warm light source streaming from the upper right, a title that sits in silhouette and then resolves out of the haze, six lines of code behind frosted glass — and a white blowout the loop cuts inside of, so the seam reads as a camera recovering.",
  },
  {
    id: "hello-tiktok",
    title: "Hello TikTok — the vertical stage",
    description:
      "A starter composition for the TikTok module: the 1080x1920 stage, the house obsidian, and a title that enters on the x-axis. Copy this folder to start a new vertical video.",
  },
];

export const getTiktokCatalogEntry = (id: string): TiktokCatalogEntry => {
  const entry = tiktokCatalog.find((d) => d.id === id);
  if (!entry) throw new Error(`unknown tiktok id: ${id}`);
  return entry;
};
