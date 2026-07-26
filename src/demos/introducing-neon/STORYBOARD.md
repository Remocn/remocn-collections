# Introducing Neon — storyboard

## Where the brand came from

Nothing in this cut was eyeballed off a screenshot.

| asset | source |
|---|---|
| palette | neon.com's compiled stylesheet, `/_next/static/chunks/04bv9~04qqy3t.css` — the `gray-new-*` ramp, `black-new`, and `#00e599` (78 occurrences, more than any other hex on the page) |
| type | the two faces the site actually serves: `Inter` (`--font-inter`, every heading and all body) and `GeistMono` (`--font-geist-mono`). A third face, `esbuild`, is declared as `--font-title` but is used nowhere on the homepage, so it is deliberately absent here. Both are on Google Fonts — no vendoring, no `delayRender` gating |
| type scale | the site's own px values (`text-[72px]` hero, `text-[48px]` sections, `text-[80px]` CTA) carried across at ×0.78, because its 72px hero sits on a 1600px container and this stage is 1280 |
| tracking / leading | `.tracking-tighter` = −0.04em, `.tracking-extra-tight` = −0.02em, `.leading-dense` = 1.125, `.leading-none` = 1 |
| logo | the inline `<svg>` in neon.com's header, `.dark` variant — both paths verbatim, mark `#34d59a`, wordmark `#fff`, viewBox `0 0 100 28` |
| icons | `autoscaling.svg`, `features.svg`, `auth.svg`, decoded cell-for-cell (see below) |
| noise | `noise-background.svg` is an feTurbulence at 10%; reproduced inline and held static, because animated grain crawls on video |
| copy | the homepage, verbatim |

## The discovery this cut is built on

Pull any icon off neon.com and it is the same construction: a square lattice of
pitch *P* where every cell holds a circle (`<rect>` with `rx` = half its width)
whose diameter is **quantised** to a five-step ladder. Measuring the rects in
`autoscaling.svg`:

```
pitch        9.4685
diameters    6.026   4.304   3.444   2.583   1.722
as k/11·P    7/11    5/11    4/11    3/11    2/11
```

So every Neon icon is expressible as a grid of digits `k ∈ {0,2,3,4,5,7}`, and
the three real icons decode exactly:

```
autoscaling      features         auth (9×8)
0 0 0 0 0 7      0 4 7 7 4 0      0 0 0 2 0 0 0 0
0 7 0 0 7 7      4 7 4 4 7 4      2 0 0 0 0 0 2 0
7 5 7 7 5 5      7 4 2 2 4 7      0 4 0 4 0 4 0 0
5 5 5 5 5 4      7 4 2 2 4 7      0 0 7 0 7 0 0 0
3 3 3 3 3 3      4 7 4 4 7 4      0 4 0 7 0 4 0 2
2 2 2 2 2 2      0 4 7 7 4 0      0 0 7 0 7 0 0 0
                                  0 4 0 4 0 4 0 0
                                  2 0 0 0 0 0 2 0
                                  0 0 0 2 0 0 0 0
```

Because the whole language is one integer per cell, it **animates**: lerp the
digits and an icon grows or morphs, drive the per-cell delay off distance and
the lattice gains a wavefront, and hand the `k` function a diagram and the
lattice *becomes* the diagram. That is the connective tissue of the film — it is
Neon's own grammar in motion rather than a generic particle grid.

The logo mark gets the same treatment, but derived rather than drawn:
`MARK_PATH` is rasterised on a 9×9 grid with 3×3 supersampling and the coverage
quantised to the same ladder. The lattice and the path therefore describe
identical geometry, which is what lets scene 1 hard-match into scene 2.

The second device is the hero: neon.com's wall of narrow glowing vertical bars
in a deep-green → green → teal → white ramp. Rebuilt parametrically rather than
screenshotted, because it has three jobs — the wordless opening, a 12% backdrop
behind the type, and, in scene 6, the actual database load the green envelope
tracks.

## Beat by beat

**1 · the field (118)** — No type at all. Bars build outward from centre on a
compressing radial stagger, each on its own spring damping so the wall never
settles in unison. From frame 78 the stand pulls inward and throws one white
spike; the mark assembles out of the lattice on top of it.

**2 · the mark (92)** — The bar shutter opens onto the same shape drawn as a
real path. The mark's outline strokes on first and the fill floods in behind it
(two curves, two lengths, one element); the four letters of NEON are clipped
into their own bands and rise on a compressing stagger. `A Databricks company` —
sentence case, because the site's uppercase mono eyebrow is exactly the device
this cut is not allowed to use.

**3 · the headline (146)** — The site's own layout: field above, headline below
at the left gutter, two `rounded-full` pills. Two lines of 56px Inter at −0.04em,
words rising on separate clocks.

**4 · the primitives (148)** — Five cards, five lattice icons. The icons lead
their own copy by five frames and the copy settles on a *looser* spring —
follow-through, so a card doesn't arrive as one rigid unit. At frame 92 a green
hairline draws left-to-right under all five: they are five faces of one backend.

**hard cut** — The one place in the film with no transition element at all. The
five primitives are on screen, and then the command that installs them is.

**5 · one command (150)** — Two-tone heading, then `$ npx neon init` in the
site's own terminal chrome.

**6 · autoscaling (178)** — Black to mint `#e4f1eb` is the largest tonal jump in
the film, so it gets the lattice, which can carry a colour change inside itself.
The chart makes the argument the copy makes: the green envelope hugs the load,
the dashed provisioned ceiling sits flat and far above it, and the gap between
them is the money.

**7 · branching (158)** — One `DotGrid` whose `k` function *is* the diagram.
`main` runs left to right, three branches fork at 45° and level out, labelled
with the site's own sub-features. The third one deletes itself again at frame
124, because that is what ephemerality means.

**8 · no platform fees (116)** — The tempo change. Six items on an *expanding*
stagger, the opposite shape to every other list in the film, so the section
accelerates away from the long held beats either side of it.

**9 · one number (104)** — 12,000,000, counting up on the exponential curve so it
decelerates into its value instead of ticking.

**10 · the close (152)** — `#151617`, the site's own CTA ground. The statement,
the sub-line, the lockup. No link.

## Motion doctrine

Two properties of the same element never share a curve or a length. Opacity
rides a quad over 7–9 frames; transform rides `Easing.bezier(0.16, 1, 0.3, 1)`
or a damped spring over 22–30. A default spring on everything is its own kind of
flatness, just a rubberier one.

Stagger compresses as `i^0.8` with seeded sub-frame jitter, so lists land rather
than tick. Children trail parents on looser damping. Exits are shorter and
steeper than entrances and never overshoot. Every scene rides a depth-split
camera (backdrop 1×, midground 0.62×, foreground 0.3×) so a held beat still
breathes, with `rotate: 0.05deg` to defeat the 1px row-snap text picks up under
an animated scale.

Dwells never repeat: 118 / 92 / 146 / 148 / 150 / 178 / 158 / 116 / 104 / 152.
Transition type changes four times and stops entirely once.

## Two transitions worth keeping

**`dotFieldCover`** — the lattice sweeps in on one diagonal and leaves on a
*different* one. A symmetric wipe reads as one mechanism played backwards; two
angles read as a material that arrived and then left.

**`barShutter`** — the hero's own bars shoot to full height on a compressing
stagger from one side, meet as a wall, then clear the other way over 0.62× the
time.

## Traps hit while building this, and their fixes

**`text-indent` inherits, and an inline-block is a block container.** Neon's
section headings carry a 96px first-line indent. Applying it to the `TwoTone`
wrapper re-applied it in front of *every* word span, so every gap rendered ~80px
wide and the copy read as badly justified text. Word spans need `textIndent: 0`.

**Word gaps must be margins, not space characters.** A trailing space inside a
`white-space: pre` inline-block does not collapse with the whitespace around it,
so gaps render two to three spaces wide. `marginRight: 0.25em` instead.

**A TransitionSeries entering presentation stays mounted at
`presentationProgress === 1` for the whole rest of the scene.** Anything not
exactly zero at p=1 keeps painting over the incoming scene until the next cut.
Two separate instances of this bit:

- `barShutter`'s exit window ran to `0.6 + 0.2 + 0.28 = 1.08`, so the last bars
  never reached zero and stood on screen for the following scene.
- `DotField` normalised its wavefront projection as `|dx|·cols + |dy|·rows`,
  which is only correct while `dx` and `dy` are positive. Past 90° — and
  `angleOut` is 205° — the raw projection goes negative, every cell lands ahead
  of the front, and the field never clears.

Both are now fixed at the source *and* behind an explicit `tail` guard that
forces the overlay to nothing by p=0.99. Any future presentation added here
should carry the same guard.
