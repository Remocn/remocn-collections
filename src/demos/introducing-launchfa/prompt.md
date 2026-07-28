# introducing-launchfa — "Say hello to my new sponsor"

A sponsor spot for **LaunchFast** ([launchfa.st](https://www.launchfa.st/)) —
production-ready SaaS starter kits for Astro, Next.js and SvelteKit, by Rishi
Raj Jain. Positioning read off the live homepage on 2026-07-28: *"Launch your
SaaS without rebuilding auth, payments, and infra from scratch"*, sold on
**no provider lock-in** and a one-time $49 licence with lifetime updates.

Sibling of `sponsor-neon`, `sponsor-21st`, `sponsor-reui` and
`sponsor-reactbits` in `~/projects/opensource/remocn-demo` — the same house arc
(hook → reveal → positioning → problem → product beat → proof → CTA → Remocn ✕
lockup), in LaunchFast's register. This one lives in its own standalone Remotion
project, like `remocn-neon` and `remocn-activebuilders` before it.

The kit here (`theme` / `motion` / `type` / `stage` / `logo` / `providers` /
`transitions`) is **inline-style only — zero `className`, zero Tailwind** — so
it drops into the main repo or any other Remotion project without dragging a CSS
layer behind it.

## Register (verified against launchfa.st's compiled stylesheet)

- **The brand colour is black.** `--color-branding: #000`, `--color-launchfast:
  #000`. Paper `#fff`, ink `#0a0a0a`, muted `#f5f5f5` / `#737373`, sidebar
  `#fafafa`, soft `#e5e5e5`.
- **There is no purple.** The favicon is called `purple-icon.png` and decodes to
  pure black and white. Anyone who calls this a purple brand read the URL.
- **One amber.** `text-amber-500` (`#f59e0b`) is the only chromatic class in the
  whole homepage markup, on the five-star rating. The film spends it once, on
  the same thing, in the CTA.
- Type is **Inter** (400/500/600); the wordmark is 600 at −0.025em, sentence
  case. Mono is their system `--font-mono` stack, used once.
- **Chrome is dotted** — `border-dotted` on the header and every card. On a
  monochrome page it is the only texture the brand has, and it carries every
  rule, card and socket in the film.

## THE FIND

The mark, traced off their favicon (threshold → connected components → Moore
boundary → Douglas-Peucker), is **four shapes: a rocket in a black disc, plus
three separate speed streaks** trailing its lower left. Every scanline of every
streak steps exactly −1px in x per +1px in y — they are 45° slashes.

**The logo is an object plus its own motion blur.** That 45° exhaust axis
becomes the film's only travel direction, and because the streaks are separate
components the reveal writes itself: the rocket lands, then the streaks arrive
after it on a looser curve, from where the rocket just was. Follow-through that
is the mark's own anatomy rather than an effect applied to it.

## The devices

1. **`streakWipe`** — a front travelling the exhaust axis with a band made of
   the mark's own 45° slashes. Bookends the film, reversing direction at the end.
2. **`slideRise` / `settleSwap`** — the house slide grammar carries the five
   boundaries in between, varied by direction (settle, drop↓, slide←, rise↑,
   slide→) rather than by mechanism. An earlier cut used a two-frame
   `filter: invert(1)` hard cut here; on paper it was the best idea in the film,
   since inverting #fff/#0a0a0a produces the LaunchFast mark at frame size, but
   watched rather than reasoned about it read as the scene switching with no
   transition. A device that has to be explained to be seen is not a device.
3. **The socket board** — three cards cycling real provider logos on
   **mutually-prime periods (29/34/41)** so the swaps never sync. This is the
   product, animated: LaunchFast's promise is that any provider pulls out and
   another drops in.

   The swap happens in **depth, not laterally**. A sideways eject says "that
   object left and a different one arrived from somewhere else" — two places.
   The claim is the opposite: the socket is ONE place whose occupant changes. So
   the front mark is dealt forward past the viewer (scale up, blur up, fade
   fast) while the next rises out of the blur behind it. Blur is always tied to
   scale — softening without shrinking reads as out of focus, i.e. as a defect;
   softening *and* shrinking reads as depth.
4. **The provider marks keep their own colours.** LaunchFast's page is black,
   white and one amber, and every bit of colour on it comes from other people's
   brands. The integration logos *are* the palette; the product is the neutral
   socket they plug into. Recolouring them would destroy the truest visual fact
   about the thing.

## Beats (642f @ 30fps, 1920×1080)

`58 / 104 / 76 / 92 / 132 / 84 / 88 / 168` — see SCRIPT.md for locked copy and
MOTION.md for the grammar.

## Doctrine

Text travels **horizontally, never vertically**, as one mass, with the stagger
in opacity only. Opacity and transform never share a curve or a length.
Entrances and exits are asymmetric. Stagger compresses (`i^0.8`) with seeded
sub-frame jitter. The camera decelerates to a **full stop** at 45% of each dwell
and only ever touches backgrounds.

**The background never moves at a boundary** — every scene is a pinned plate
(colour, dotted field, grain, camera) plus a travelling content layer, split via
context and applied by `Paper` / `Dark`. The plate cross-fades in a three-frame
gap where no content is on screen, so a black→white change never passes mid-grey
behind type. Nested boundaries compose rather than override — see MOTION.md, it
is the subtlest bug in this build.

A slide holds its incoming content off-frame until 56% of the boundary, so a
scene entered that way is invisible for its first ~12 frames. Its content must either
be static structure (simply revealed, which is how the week bar and the socket
board work) or start at roughly that frame. Content timed from local 0 plays its
entrance where nobody can see it. Scenes a *wipe* reveals do need content at
local 0.

No letter-spacing, no uppercase, no eyebrows, no badges, no pills, no pulsing,
no glow, no gradient text, no `+` suffix on numbers.

## Render

```bash
npx remotion render src/index.ts Main out/launchfa.mp4 --crf=18 --jpeg-quality=90
```

No `--gl` flag needed — no WebGL anywhere in this cut, just DOM, SVG and CSS
masks.
