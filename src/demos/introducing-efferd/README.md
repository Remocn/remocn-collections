# introducing efferd

A 40-second film for [efferd](https://efferd.com) — a library of ready-made
shadcn/ui blocks. 1202 frames, 1920×1080, 30 fps, one composition (`Main`).

Every block on screen is a **real efferd block**, rebuilt from the source in
their public registry (`https://efferd.com/r/<name>.json`), with its real copy
and its real numbers. Not one line of text in the film was written for it.

## The idea in one line

efferd's logo is a stepped "E" made of interlocking block tiles. A company that
sells blocks has a mark made of blocks — so the film is a **vertical conveyor**
of those tiles at product scale, and nothing on it ever comes to rest.

## Running it

```bash
bun install
bun run scripts/make-audio.ts  # regenerate the soundtrack after any retime
bunx remotion studio           # preview
bunx remotion render src/index.ts Main out/introducing-efferd.mp4 \
  --scale=2 --crf=15 --x264-preset=slower --jpeg-quality=95 --gl=angle
```

`--scale=2` is not optional. The film pushes type on Y — the brief asked for it
— and the card's centred offset lands on a half CSS pixel, which is an exact
device pixel only at 2×. At 1× the borders go soft.

## Layout

```
video/            the pipeline's own record — read these first
  analysis.md     what the film is, who it is for, every source it draws on
  brand.md        efferd's tokens, faces and mark, read off the live stylesheet
  script.md       the beat map, scene by scene, with the verbatim copy
  motion.md       the tile cycle, frame by frame, and the two rules it overrides
  review.md       what the render showed and what was changed because of it
  audio.md        the soundtrack: why it is a script, and what it is made of
  assets/         rasterised logo references used to verify the geometry by eye

scripts/
  make-audio.ts   synthesises public/soundtrack.wav FROM the beat map

src/
  timeline.ts     THE beat map. Starts are derived from lives; never typed.
                  The picture and the score both derive from this file.
  theme.ts        efferd's tokens, dark and light
  fonts.ts        Geist · Geist Mono · Outfit, via @remotion/google-fonts
  Main.tsx        one ground, seventeen Sequences, no transitions

  motion/
    ease.ts       pow5In/Out (GSAP power4), backOut(1.7), expoOut, easeInOut
    tile-clock.ts the whole cycle as pure numbers — retiming is a one-file edit
    WordWindows   the headline device: words masked and pushed up on back.out
    data.tsx      ramps that are allowed to be cut off mid-flight

  breaks/         the seven interstitials, and the shell they share
  brand/          the authentic mark, wordmark and third-party logos
  ui/             shadcn primitives at efferd's token values, as inline styles
  tiles/          one file per slab on the conveyor
  scenes/         the mark assembling, the ground, the lockup
```

## Two things worth knowing before editing

**There are no transitions.** No `TransitionSeries`, no cut, no crossfade. Beats
are plain `Sequence`s on one ground, overlapping by six frames so the outgoing
slab is always still leaving when the next one starts arriving. If you add a
transition you have removed the film's entire premise.

**`useTileClock()` throws outside `<Tile>`.** Deliberately. A tile component
that calls it at its own top level sits outside the provider and silently reads
frame 0 forever — which cost this film three broken tiles on the first render
(icons that never drew, a rule that never wiped, a terminal that never typed).
Take the clock from `<Tile>`'s render prop instead:

```tsx
<Tile life={life}>{({ f }) => …}</Tile>
```

**Never put a slow `transform: scale()` on anything with a hairline.** A scale
creeping ~0.001 a frame re-rasterises the subtree every frame, so 1 px borders
flicker in intensity and hard edges quantise — measured, and it is exactly what
"the block jitters and its border shimmers" looks like. The slow grow that
caused it has been removed from the film entirely. What is left of the lesson:
the card frame is only ever sized in whole pixels, its centred offset is left
unrounded (an integer width makes it a half CSS pixel = an exact device pixel at
`--scale=2`), and the background ladder's drift is quantised. Rounding the
offset too is worse, not better — it halves the precision and the edge starts
stalling a frame and jumping two.
