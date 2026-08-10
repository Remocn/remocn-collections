# sponsor-neon — "Say hello to my new sponsor"

A sponsor spot for **Neon** ([neon.com](https://neon.com)) — serverless Postgres,
by Databricks. Current positioning, read off the live homepage: *"Neon is the
Postgres backend designed for apps and agents"*, with **cloud primitives for the
AI Engineering era** — the database plus Managed Better Auth, Functions, Object
Storage and an AI Gateway, integrated with a single command.

Sibling of `sponsor-reui`, `sponsor-gramotion` and `sponsor-reactbits` — the same
arc, in Neon's register.

**This spot reuses the brand kit of the standalone `introducing-neon` film**
(`~/projects/opensource/remocn-neon`), copied into this folder as `theme.ts`,
`motion.ts`, `logo.tsx`, `dot-matrix.tsx`, `aurora.tsx`, `console.tsx`,
`transitions.tsx`, `spectrum.tsx`, `tilt.tsx`, plus `type.tsx` for the type and
stage furniture that were scene-local in the film. The two cuts deliberately
share a palette, a motion grammar and a set of devices — a fresh set of
entrance curves would read as a different brand even with an identical palette.
The kit is inline-style only (zero `className`), so it drops into this repo
without touching its Tailwind/shadcn layer.

## Register (verified from neon.com's compiled stylesheet)

- Brand green `#00e599` — 78 occurrences, more than any other hex. Mark on dark
  `#34d59a`, partner teal `#00e5bf`, deep `#0b4c43`.
- Stage `#0c0d0d` (`black-new`), and the `gray-new` ramp: 40 `#61646b`,
  50 `#797d86`, 80 `#c9cbcf`, 98 `#fafafa`.
- **Two palettes, kept apart.** The marketing ramp above for anything reading as
  the *page*; Neon UI's own console tokens for anything reading as the
  *product* — card `#131414` (not `#18191b`), border `#262727` (not `#303236`),
  amber `#f59e0b` as the one non-green accent the system allows itself.
- Type: **Inter** everywhere (the site's `--font-inter`; every heading resolves
  to it) + **Geist Mono**. Body 400, headings 500. `tracking-tighter` −0.04em,
  `leading-dense` 1.125, and the site's first-line heading indent.
- Never Databricks red except on the parent-company mark itself.

## The device

Neon's own icons (`autoscaling.svg`, `features.svg`, `auth.svg`) are a **square
dot lattice**: pitch P, and every cell holds a circle whose diameter is
quantised to `k/11 · P`, `k ∈ {0,2,3,4,5,7}`. So an icon is literally a grid of
digits — which means it animates, and which means you can hand the `k` function
a diagram and the lattice *becomes* the diagram. The branching beat is authored
that way (7 = commit node, 5 = the line between them). The second device is the
hero's field of floating lit bars, rebuilt as Neon's actual GLSL.

## Beats (626f @ 30fps, 1280×720)

1. **Hook** (70f) — "Say hello to my new sponsor" on an almost-empty aurora field
   that ignites through the dwell.
2. **Reveal** (104f) — the real logo assembles itself: the mark stroke-draws, the
   fill floods in behind it, then the four glyphs of NEON unmask from their own
   baselines upward on a compressing stagger. "A Databricks company" beneath,
   with the Databricks mark. The logo is never recoloured or reconfigured — only
   the reveal is animated, per Neon's guidelines.
3. **Heading breaker** (96f) — the two-tone paragraph, Neon's most recognisable
   typographic move, carrying the live hero copy. Its own scene, no visual beside
   it.
4. **Three product beats** (174f, hard cuts) — instant branching as an animated
   lattice diagram; advanced autoscaling as a real console panel (square
   breathing status dot, fenced mono meta, hatched load trace under its own
   trailing-max envelope); Managed Better Auth as the real decoded auth icon.
5. **Proof** (70f) — 12,000,000 Postgres databases started daily. Plain number,
   no suffix, over a lattice that assembles outward from the centre and clears a
   band for the type.
6. **CTA** (72f) — `npx neon@latest init` typing itself into a well, under
   "Integrate with a single command and the LLM does the hard work". The real
   command: it authenticates, provisions and wires the editor's MCP in one go.
7. **Outro** (180f) — the inherited Remocn gesture: a green-recoloured smoke
   ring, the R mark drawing itself on, "emocn" sliding out from behind its own
   clip, then the real Neon lockup sliding in. **Remocn ✕ NEON.**

## Motion doctrine

- **Text travels HORIZONTALLY, never vertically.** This is a jitter fix, not a
  style choice: a browser snaps a glyph's baseline to a whole device pixel, so
  the sub-pixel part of a Y translate cannot be drawn — the line holds for
  several frames and then clicks a full pixel. Horizontal glyph advances are not
  snapped that way, so the identical curve that ticks on Y is smooth on X.
  `remocn/short-slide-right` is the same conclusion reached independently.
- The horizontal move is **ONE `translateX` on the whole run**, with the stagger
  living purely in per-word opacity. Never per-word X travel: on Y words pass
  over each other's empty space, but on X they share the line box, so a per-word
  X stagger slides neighbouring words through each other.
- Anything that *contains* text moves on X too — the console panel, the terminal
  well. Those are the ones that get missed.
- Opacity and transform never share a curve or a length. Opacity rides a short
  quad; travel rides a long expo or a damped spring roughly 3× that.
- Travel windows are still **clipped** shorter than fade windows, to keep a move
  above ~2px/frame. On X that is polish rather than a workaround.
- For any **fade-based** boundary (`lift`), render a frame at `p≈0.3–0.35` and
  confirm it is not empty: `lift` zeroes the outgoing scene at `p=0.3` but does
  not reveal the incoming one until `p=0.34`, so whatever sits on the incoming
  plate IS the frame for a beat. Content therefore starts at `at={0}` in the
  scenes that a lift uncovers. Wipes don't have this failure mode.
- The camera only ever touches backgrounds. It is never allowed to wrap type.
- Boundaries are **wipes, never covers**: a front crosses the frame with the
  brand texture riding only in a narrow band, so a legible headline is never
  sitting under an opaque plate. Every presentation carries an explicit tail
  guard, because a `TransitionSeries` entering presentation stays mounted at
  `presentationProgress === 1` for the whole rest of the scene.
- The aurora is ONE field on ONE clock — each scene passes its own absolute start
  as `timeOffset`, so the bars travel through the boundaries instead of
  restarting.

No letter-spacing, no uppercase, no badges, no pills, no installation pill, no
pulsing, no plus-suffix on numbers, no swirl / ripple.

## Render

`NeonAurora` is raw WebGL and comes out black under the default headless
renderer. The ANGLE renderer is now set repo-wide in `remotion.config.ts`
(`Config.setChromiumOpenGlRenderer("angle")`), so `--gl=angle` no longer has to
be passed by hand:

```bash
npx remotionb render sponsor-neon out/sponsor-neon.mp4 --crf=18 --jpeg-quality=90
node scripts/render-frames.mjs sponsor-neon 20 95 190 250 285 345 375 425 560
```

Caveat worth knowing: the config file is only read by the **CLI and Studio**. The
Node APIs ignore it, which is why `scripts/render-frames.mjs` and
`render-thumbs.mjs` pass `chromiumOptions: { gl: "angle" }` themselves — and why
that stays necessary in any new script. Finals go at `--scale=2`.
