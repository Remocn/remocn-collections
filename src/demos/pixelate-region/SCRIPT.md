# pixelate-region — why you can record the real thing

1920×1080, 30fps, 848 frames (28.3s). Standalone Remotion project inside this
repo; render from this folder (`node render.mjs`), never from the parent — the
component needs `chromeMode: chrome-for-testing`.

## The find

The component's argument is a **rectangle**. So the film gives the rectangle a
body and then does the only three things anyone actually does with this
component, in order and without leaving the shot:

> select the rectangle → write the component → the secret is gone

Everything happens to one API keys page held edge to edge. That is not a style
choice: the claim being made is *the rest of the frame is untouched*, and a film
that cuts away cannot show it. The single cut in the whole piece is the one into
the install card, which is the film saying the demonstration is over.

The surface is an API keys page because that is the honest home of the problem —
an app shows a secret key **exactly once**, at the moment it is created, and the
moment it is created is the moment you are most likely to be recording. Row one
is masked by the app itself. Row two is not. That is not a mistake in the mock;
it is the reason the component exists.

## The beats

| frame | beat | on screen |
|---|---|---|
| 0 | open | the console assembles, `sk_live_4f9a2c7e1b8d3a6f0e5c` legible. Popover: *This key is in every frame of the file.* |
| 90 | select | a marquee is dragged over the key; the popover prints its numbers |
| 180 | code | those numbers typed into `<PixelateRegion>`; at frame 254 — as the last bracket lands — `cellSize` opens from 2 to 28 and the key coarsens into blocks |
| 320 | second | the card **travels** to the account in the top bar, a second region is inserted into the array, and the email *and the avatar beside it* go under one box |
| 450 | trust | *It cannot fail open.* — no shader is a plain opaque block; too many regions throws |
| 560 | install | `npx shadcn@latest add @remocn/pixelate-region`, alone, at 52px |
| 672 | outro | the house lockup |

## Decisions that are load-bearing

**The rect numbers are printed, not typed.** `codeFor()` builds the JSX from
`keyRect()` and `emailRect()` — the same expressions `console.tsx` draws the row
and the email with. This is the component's one real failure mode refused at the
source: a rect typed by hand against a layout keeps rendering a *convincing*
mosaic after the layout moves, which is the worst way for a redaction to fail,
because it looks exactly like a working one. It has already happened once in
this repo.

**The popover goes where the selection is.** Its x, y and tail all come from the
anchor rect, and it travels 323px when the film selects the email. A callout
that stays where the last rectangle was is a caption, not a callout. The card is
clamped into the frame — but the tail is put back on the rect's centre line
afterwards, because clamping without that is how a callout ends up pointing at
nothing.

**`CARD_W` is derived, not chosen.** At 686 the card comes to rest on real edges
in both positions it ever takes: under the key its right edge clears the
`Created` column; under the email it lands on the table's own right edge and
covers the `Create key` button whole. Anything between those lands mid-word, and
a half-word under a card reads as broken chrome rather than as an overlay.

**The cover is the code finishing.** `KEY_COVER` is the frame the block stops
writing, not a round number near it. Retime the typing and it moves.

**The account is one region, not one field.** `emailRect()` runs from the head
of the address to the far edge of the avatar: a face is as identifying as the
mail it sits next to, and covering one of the pair while leaving the other sharp
is a redaction that has decided the wrong half was the secret. The avatar
carries initials for the same reason a mosaic needs something to destroy — over
a blank grey disc it is invisible.

**`cellSize` opens from 2, once.** A cell of 2 is the picture; a cell of 28 is
the redaction. Watching the ten frames between them is the clearest statement of
what the prop is for — and nothing is being animated that the component does not
already do. The second region lands at full size; that lesson is taught.

**The console never stops moving.** A mosaic held over a frozen screenshot is a
still image of a mosaic. The log ticks on a step function, the usage meter runs
a travelling wave, the request count and `Last used` climb. All pure functions of
the frame, so a distributed render has no seams.

## Traps this film sat on

- **`opacity < 1` over a WebGL layer.** It opens a stacking context, and under
  headless ANGLE that drops the shader *and everything painted before it* out of
  the composite, silently. The marquee therefore fades in its own colour channel
  (`limeA()`), not with `opacity`.
- **`PixelateRegion` is mounted only when `regions` is non-empty.** An empty
  array would leave a full-frame WebGL no-op alive over the scene.
- **The captured child must be an `AbsoluteFill`.** Inside an html-in-canvas
  subtree a bare `inset: 0` div measures 0×0 and the capture comes back fully
  transparent — the console renders as nothing, with nothing thrown.
- **Under the default `headless-shell`** (and in the parent repo's studio) the
  component takes its documented fallback: a plain opaque block per region. The
  film still redacts everything it says it redacts; only the mosaic is lost.
