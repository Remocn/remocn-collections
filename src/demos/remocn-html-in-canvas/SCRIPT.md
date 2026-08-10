# SCRIPT — html-in-canvas (remocn release cut)

Locked copy. The video is text-driven (no VO on the changelog page), so each
line below is also the on-screen copy budget for its beat. Silent beats are
omitted.

1. A filter reads the colour under it.
2. Let it read somewhere else.
3. html-in-canvas — the browser hands you the pixels.
4. Do it for every pixel. That is a picture.
5. Tear it. Burn it. Grind it to dust. Shear it out of register.
6. None of it was drawn on top.
7. A cut is over in twelve frames. This runs the whole scene.
8. Put it on a tube. Shoot it through glass. Starve the bitrate. Corrupt it on
   a schedule. Hold it under water. Run it through a press. Read it back as
   text. Project it. Cover the key.
9. Same pixels in every render.
10. Sixteen components. One command.
11. Open source, all the way down.

---

## THE FIND

From the release's own Getting Started page:

> A CSS `filter` can only work with the colour already under each pixel: blur
> it, tint it, raise its contrast. It cannot read somewhere else. Every filter
> here does exactly that — it writes each output pixel from a _different_
> source coordinate.

Sixteen components, one idea: **an output pixel is allowed to come from
somewhere else.** That is what a stylesheet cannot reach and it is the only
reason the category needs a browser API.

So the argument is a **coordinate**, and the film says it at scale one before it
says it at scale 1920×1080. It opens on a single lit cell of a lattice with its
source coordinate printed underneath. CSS is allowed to work on it — blur,
brightness, hue-rotate — and none of those move it. Then a colour arrives from a
cell it could not have reached, and the number under it is a different number.

That readout changing is the product. Everything after it is the same event,
larger.

## SHAPE

Four acts. The release ships three shapes, and the fourth act is what the third
shape is for.

| Act | What is on screen                                              | Job                     |
| --- | -------------------------------------------------------------- | ----------------------- |
| I   | one pixel, caged by CSS, then reading from elsewhere            | hook, then the mechanism |
| II  | the same read at scale — five ways to tear a frame apart        | escalation              |
| III | ten hands on one picture, then everything switches off          | proof                   |
| IV  | the count, the command, the lockup, the tube giving up          | close                   |

## THE BOOKEND

`tv-power-off` collapses the picture to a glowing line, pinches the line to a
phosphor dot at the centre of the frame, and lets the dot decay. That dot is the
pixel Act I opened on, which is why the film ends there and why the `phosphor`
prop is pulled off its default blue-white toward the accent. The last frame of
the film is its first frame with the power cut.

It is the only reason the ending is an effect rather than a fade: a film whose
whole subject is what you can do to a frame has no better last word than
switching the frame off, and no better last image than the object it started on.

## BOUNDARIES

Every cut in Act II is one of the five new canvas transitions, and the shot
going in is the shot coming out — so what you watch is pixels being handled,
not scenes being swapped.

| From → To  | Presentation       | Frames | Why                                                |
| ---------- | ------------------ | ------ | -------------------------------------------------- |
| I → II     | `gridWave`         | 36     | the lattice already **is** a grid of cells; it stands up and comes down as the picture |
| S1 → S2    | `glitchCut`        | 12     | tears the frame; built for 8–14f                   |
| S2 → S3    | `emberBurn`        | 40     | the copy burns before the ground it sits on        |
| S3 → S4    | `particleDissolve` | 36     | the frame reverses out of its own dust             |
| S4 → S5    | `displacement`     | 18     | the fastest of the five, so it closes the act      |

**Act II → Act III is deliberately not a transition.** A filter has no progress
and no second scene, so the treatment simply switches on over a shot that never
moved: `vhs-filter` interpolates `intensity` 0 → 1 and the picture goes under
tape without a cut. That boundary _is_ the difference between the two
categories, performed rather than captioned.

Inside the Act III montage the swaps are hard cuts. The shot underneath is
identical across all ten, so a cut there reads as the treatment changing, not
the scene.

Two beats change their line without any cut at all — the Act II payoff and the
Act III opener — because both are claims about a picture that did not move, and
cutting to make them would contradict them.

## THE SHOT

An edge-to-edge editing surface: top chrome flush to the frame, the copy in the
middle, a filmstrip of numbered frames, and a timeline of named clips over an
audio meter. Dense with true small things, because that is what gives ASCII
cells, halftone dots and pixelate blocks something to bite into.

**It had a safe-frame border and corner ticks, and that was the single reason
the film read as static.** A bordered card is a poster, and fifteen posters in a
row is a slideshow however the boundaries between them behave — the wrapper
never changed and neither did the contents, only the word inside. The border
also weakened the claim: the subject is a frame of video, and a frame of video
does not have a frame drawn inside it.

So the surface plays. The timeline scrolls right to left under a playhead that
stays put — moving the edit past a fixed head, which is both what an editor
looks like and more alive than a line crossing a still frame. The filmstrip
above it travels at 0.55 of that rate, because two speeds read as depth where
one speed reads as a single sliding sheet. The ground drifts. The meter is a
travelling wave, not a pulse: the shape moves sideways through the bars rather
than the bars breathing in place.

**Every one of those clocks is the FILM's, not the scene's.** A hard cut inside
the montage must not restart the timeline; if it did, each cut would read as a
new shot rather than as the same shot under a new treatment, which is the one
thing Act III cannot afford.

This is not decoration. `ascii-render` and `halftone-print` re-measure the
picture every frame, and held over a frozen surface they had nothing to
re-measure — ten filters came out looking like ten stills.

One property flips: `halftone-print` gets the shot on paper. A dark scene
saturates every cell and the screen disappears, which the filter's own docs say,
so the print beat prints. That needed a second ink value in the palette
(`block`, separate from `rule`): the screen sizes each dot by the ink under it,
so hairline-weight fills screen down to nothing and the print beat came out as
an empty sheet. Hairlines stay light; filled blocks get weight.

## THE NEW SHADER

Act I's ground is **`shader-dot-grid`**, written for this film and shaped to
drop into the main registry — see `registry/README.md`. It wraps paper's
`DotGrid`, the last of their pattern shaders with no remocn component, and adds
the thing that shader does not have: motion. `DotGrid` is static, and its offset
uniforms are bounded, so travel is reduced modulo the lattice gap before it is
converted — the drift is seamless, unbounded in time, and a pure function of
`frame`.

It earns its place rather than decorating: the film needs a coordinate system to
put one pixel inside, and the lattice is that. It holds perfectly still while
the pixel is making its point, and only starts travelling once the field goes
live.

## THE CAPTION TRACK

The component names run in the bottom-left through Acts II and III only, and
they are the one thing in the film that is never material — they sit above every
treatment so they stay legible under an ASCII ramp and a mosaic alike.

They do **not** run over Act I or Act IV. The opening is one lit cell and the
number under it, and the ending is the lockup and the tube giving up; a caption
in the corner at either point is a second thing to read at the exact moment
there should only be one.

## MOTION LANGUAGE

Smooth long-tail settles, no overshoot except where a shipped component's own
easing owns it. Reveals are sequenced to the copy rather than dumped at the top
of a beat. Stillness is the default: the lattice does not breathe, and the one
camera-ish move in the film is the lattice starting to travel at the moment the
act says everything is now doing this.

Text is remocn's: `short-slide-right` for entrances (travel on x, never y —
baselines snap to whole pixels and x-advances do not), `per-word-crossfade` for
every in-place swap, `shimmer-sweep` for the name, `line-by-line-slide` for the
count.

No decorative tracking, no all-caps, no eyebrow labels, no pulsing, no install
pill. The command is a mono line on a stage, which is what a command is.

## RENDERING

html-in-canvas needs Chrome 149+, which Remotion only ships under
`chrome-mode: "chrome-for-testing"` — the default `headless-shell` renders every
component's CSS fallback instead, and the film silently comes out looking like a
stylesheet. Verified: `htmlInCanvasSupported=true` on Chrome for Testing 149.

    bun run render                       # → out/html-in-canvas.mp4
    node stills.mjs 60 305 1645          # scattered stills from one bundle

Studio preview degrades to the CSS fallbacks unless the desktop Chromium has
`chrome://flags/#canvas-draw-element` enabled. That is by design in the
components and it means the preview is never broken — but judge this film on a
render, not on the preview.

### One trap worth naming

Never put `opacity < 1` on a wrapper that spans the frame above the WebGL
ground. It opens a stacking context, and under headless ANGLE that drops the
shader — and everything painted before it — out of the composite. It fails
silently, and only from the frame where the fade first leaves `1`, so the still
you were checking looks fine and the one twenty frames later is empty. Fade the
elements, not the group.
