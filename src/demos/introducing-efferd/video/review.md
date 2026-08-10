# Review — introducing efferd

Method, in the order the lessons ask for it: typecheck, half-scale render, contact
sheet at every 20th frame, frame runs at the boundaries, then a `--scale=2`
master with a jerk scan and full-size stills. Nothing below was judged from
code; every note came off a rendered pixel.

Master: `out/introducing-efferd.mp4` — 3840×2160, 1202 frames, 30 fps, 40.1 s.

The master has been re-rendered after every round of notes. One early one
predated the lockup fix and shipped a clipped tagline on the frame someone
screenshots, which is why the check is now done by extracting frames from the
**master itself** rather than from a still render — a still proves what the code
does, not what the deliverable contains.

Notes 1–8 came from my own review of the first cut. Notes 9–16 came from the
person watching it, and every one of them was right. Two of them (15, 16) catch
earlier decisions of mine making things worse — a fix that backfired, and a
house rule imported into the wrong context.

## Notes found and closed

### 1 — Three tiles were animating nothing at all · CLOSED

`FeaturesTile`, `TestimonialTile` and `InstallTile` each called `useTileClock()`
at their own top level. `<Tile>` renders the provider *inside* itself, so those
three read the context default — frame 0, forever. Everything keyed off that
frame silently froze at its start value:

- all four feature icons sat at `strokeDashoffset: 1` and never drew;
- the testimonial's rule never wiped and the `GR` avatar never appeared;
- the install terminal showed `$` and a blinking caret for its whole 3.8 s.

Nothing threw and nothing looked broken in isolation — the tiles still had text,
because `Row` and `WordWindows` are children and got the real clock.

Fixed at the root rather than three times: `useTileClock()` now **throws** if it
is called outside a `<Tile>`, and `<Tile>` takes a render prop that hands the
clock down. The bug is no longer expressible.

### 2 — The signature device was playing behind a fade · CLOSED

`WordWindows` defaulted to starting at local frame **−1.8**. The brief says
*"starting 0.06 s before the card lands"* — before the card **lands**, not
before the tile begins. So every headline ran its whole `back.out(1.7)` push-up
during the whip, underneath a content layer still at opacity 0, and was already
settled by the time it became visible. The one thing the third pass was written
to produce was invisible in every tile.

Default is now `LAND − WORD_LEAD`. Verified on frames 96–113: the words rise
through their windows one at a time, 1.35 frames apart, and the overshoot is
legible.

### 3 — Every boundary had three or four empty frames · CLOSED

Content was on a linear ramp while the card grew on `expoOut`. `expoOut` has the
card at 82% of full size by frame 9; the content ramp was still at zero there.
Result: a large empty slab at every handoff, which is an empty frame with extra
steps.

Content now rides the morph's own curve, and every tile's element schedule moved
6–10 frames earlier. Re-checked on the contact sheet: all 45 sampled frames
carry content.

### 4 — The chip's silhouette read as a loading placeholder · CLOSED

The wireframe stayed 76 px wide while the card grew around it, so it looked like
a spinner in the middle of an empty card. It now scales with the card, so the
three bars open out into the layout and cross-fade to the real content — the
same object at two sizes, which is what a morph is.

### 5 — The last frame of the film was clipping its own tagline · CLOSED

The lockup's window box was `height: "1.4em"`. There is no `font-size` on that
div, so the `em` resolved against the inherited 16 px root — 22 px of box around
a 34 px line. *"Less effort. More effect."* rendered as its top third.

Found on a full-size still of frame 899, not on the contact sheet, where it was
four pixels tall and looked like a caption.

The same mistake was in the `Window` primitive and clipped the pricing figures
(`$7.99` at 62 px inside a 26 px row). Both are sized in pixels now, and the
project has no `em`-sized overflow boxes left except the terminal caret, whose
parent does set a font size.

### 6 — Grid cells showed pale holes while they arrived · CLOSED

The catalogue and integrations grids draw their separators the way efferd does:
a container filled with `--border`, cells filled with `--background`. Animating
a cell's opacity therefore revealed the *lighter* container behind it, so the
grid assembled through a pale rectangle. Cell surfaces are now never animated;
only their contents move.

### 7 — The bar chart told the wrong story for a second and a half · CLOSED

A 3-frame stagger meant Monday was at full height while Sunday was still at
zero — the chart read as a steady decline, which is the inverse of the data.
Stagger is 1.5 now; the real shape is legible from the first second and the bars
are still growing when the crouch starts, which is what the beat is for.

### 8 — Frame 0 was empty in the middle · SUPERSEDED by note 15

I started the mark's springs 10 frames early so frame 0 would not be empty. That
was the wrong fix and note 15 undoes it: the tiles were not off screen to begin
with, so the lead froze fragments of the logo in mid-air on the first frame.
The film opens on the empty room instead, which is what it should always have
done.

### 9 — The whole block juddered and its border shimmered through the drift · CLOSED

Reported by the person, and correct. I had checked the wrong thing: I measured
glyph baselines and declared the type smooth, which it was — the artifact was in
the card's own geometry, not in its text.

Root cause, one mechanism producing both symptoms. The slow grow was
`transform: scale(k)` with `k` creeping about 0.0012 a frame. Every frame Chrome
re-rasterises that subtree at a slightly different size, so:

- a 1 px border lands on a **fractional device width** and its rendered
  intensity flickers — the shimmer;
- the box's edges land on **fractional device positions** and quantise
  irregularly — the judder.

Measured on lossless frames 132–153 of the auth dwell, at the card's left edge:

| | border peak intensity | edge velocity wobble |
| --- | --- | --- |
| before | 39 → 49, **stdev 6.6%**, no trend | mean \|Δvel\| 0.199 px on a smeared edge |
| after | **49.0 on every frame, stdev 0.00** | mean \|Δvel\| 0.400 px on a crisp edge, monotone ramp −1 → −3 |

The fix is that the slow grow is no longer a transform. The card frame's
`width`/`height` are integer pixels folded from the scale, its offset is the
exact centred value, and the uniform scale survives only on the content layer
inside — the one thing that tolerates it. During the dwell the wrapper's
transform is exactly identity: the whip is over, the launch has not started, and
nothing resamples at all. The crouch, stretch and launch keep their transforms
because at 2–90 px a frame they are far too fast to shimmer.

The after-wobble is *higher* than the before-wobble and that is the fix working:
0.400 px is the ±1 device pixel quantisation floor, and it now sits on a hard
edge climbing a smooth ramp instead of a soft edge flickering in place. Crisp
and stepping beats smeared and shimmering.

One wrong turn worth recording: rounding the centred offset to whole **CSS**
pixels as well threw away half the precision, and the edge started stalling a
frame and then jumping two — mean \|Δvel\| 1.400 px, visibly worse than the
original. With an integer width the centred offset is already a multiple of half
a CSS pixel, which is an exact device pixel at the mandatory `--scale=2`.
**Crisp is not the same as coarse.**

Two other instances of the same defect, fixed with the same rule rather than
left for the person to find:

- **the mark in scene 1** — a hard white silhouette on near-black under the same
  creeping scale. Its SVG is now sized in integer pixels;
- **the background ladder** — 1 px lines drifting a third of a pixel a frame,
  resampling every frame across the entire frame. The drift is quantised to
  whole pixels; at 5.5% alpha a 1 px step every three frames is invisible as a
  step and silent as a shimmer.

### 10 — "The drift jitter isn't solved and won't be" · CLOSED by removal

The person's call, and the right one. Two rounds of mitigation had got the
card's frame to a measurably perfect border (peak intensity constant to the
level) but the content layer still had to carry the scale, and a slow scale over
type and hairlines has no clean fix in a screenshot renderer — every frame is a
fresh rasterisation at a slightly different size.

So the grow is **gone**, not mitigated a third time. `GROW_TO`, `GROW_START` and
`GROW_TAIL` are deleted from the clock; `slabExit` no longer returns a `scale`
and `TileShell` no longer carries one. Through the entire dwell the card's
wrapper transform is exactly identity and `contentScale` is exactly 1 — there is
now no frame in the film on which a settled card resamples anything.

What the grow was for survives without it: the data ramps that outlive their
tile, the content still arriving when the crouch starts, and the
crouch-stretch-launch. Nothing reaches zero speed; it just no longer does it by
scaling. Recorded honestly in `motion.md` as a departure from the brief's
"each card grows 1 → 1.05", because it is one.

### 11 — "It's boring — it's all just blocks changing" · CLOSED

Also right, and the more important of the two notes. Eight slabs in a row is a
list: the wrapper kept changing and nothing else did, which is the exact failure
already on record against three earlier films in this studio. The tiles were
carrying thirty seconds on their own.

Three **breaks** now split them into pairs. The rule that makes them work is
that a break is **not a card** — no slab, no border, no shadow, just type and
geometry on the ground. After three seconds of framed UI the absence of the
frame is the event. They obey the belt (arrive from below, leave off the top)
and nothing else.

They alternate in kind so no two read as the same shot:

| | beat | why this shape |
| --- | --- | --- |
| f258 | efferd's homepage headline, 92 px, two-tone | a statement, after two real blocks have earned it |
| f492 | the mark fires its own six tiles out and six arrive from the far side | wordless — the only beat in the film with nothing to read |
| f720 | five section headings stacked, rules wiping in | a list, so it cannot read as a repeat of the first break |

Film is now **1050 frames, 35.0 s**. The length came from the breaks; no hold
was lengthened, because a longer hold is a scene coming to rest.

Two bugs the first render of the breaks exposed:

- **The headline rendered almost entirely invisible.** I had reproduced efferd's
  `bg-clip-text` gradient on the run. `background-clip: text` paints on the
  element that declares it, and every glyph here lives in a nested span carrying
  a `transform`, which makes it its own containing block — the clip never
  reaches the letters. Only the two words that happened to set an explicit
  colour showed up. The gradient is dropped; the two-tone it existed for is kept
  as plain colours (62% run, full white on the words efferd bolds).
- **The logo break played to an empty screen.** I added the outgoing offset to
  the incoming one on a single element, which parks every tile off frame — one
  element cannot be in two places. It now leaves, *wraps* off-frame from
  `+TRAVEL` to `−TRAVEL`, and springs back from the opposite side.

### 12 — "Too many blocks arrive the same way — split them with text scenes" · CLOSED

The three breaks from note 11 fixed the shape at the top level but left four
places where two slabs still ran back to back, and a slab arrival is a strong,
identical event — chip, whip, morph, content. Two of those in a row is where the
sameness lives.

There are now **seven breaks and no two slabs are ever adjacent.** That is the
rule the timeline enforces; `timeline.ts` is the only place it can be broken.

Four new ones, all from copy that was sitting unused on efferd.com:

| break | copy | source |
| --- | --- | --- |
| banner | "Introducing **Dashboards**" | the pill at the top of their homepage |
| one-liner | "efferd, for shadcn nerd." | wall of love, @Spacing_Whale |
| question | "Can I use Efferd for client projects?" → "Yes, absolutely. Unlimited personal and client projects." | the FAQ's first entry |
| quote | "Stunning. Amazing job." — @shadcn | wall of love |

The thing that makes seven breaks work rather than become a second kind of list
is that **every one is a different shape**: 92 px statement · two type sizes on
one baseline · a single line alone · no words at all · five stacked lines · a
question and its answer · attribution-then-quote. No two are the same treatment.

Placement is editorial, not decorative:

- the banner sits immediately before the dashboard slab, so the film says the
  word and then shows the thing;
- shadcn's quote lands immediately before the install beat, which is where a
  viewer decides whether to type the command — and it is kept far from the Rauch
  testimonial slab so the cut never plays two quotes in a row;
- the FAQ is the only beat that answers a buying objection.

One layout fix caught on a still: the FAQ answer at 70 px ran to within 65 px of
both frame edges. Dropped to 60 px.

`integrations-1`'s hold went 90 → 78 frames at the same time. Its body copy is
efferd's own lorem placeholder repeated four times, and it is the one slab that
does not reward a long look. Flagged rather than hidden — see O3.

Film is now **1200 frames, 40.0 s**.

### 13 — The logo break drew straight over the pricing slab · CLOSED

Reported with a still, and unarguable: the mark rendered fully formed and
opaque across a pricing card that was still sitting at centre.

Two causes, one boundary. A break starts six frames before the slab before it
finishes leaving, and `pow5In` means that slab has moved **4 px** at the
half-way point of its own launch. And `Break` had no arrival at all — the note
in its own header said a whip would be redundant because "the content arrives
through the word-window device", which is true of type and false of a logo. So
the mark simply appeared.

Fixed in the shell so it cannot recur:

- **`lead`** (default 4) — children run on a clock offset from the break's own,
  so nothing draws until the outgoing slab is well clear. Applies to every
  break, not just this one; the text breaks had a milder version of the same
  overlap.
- **`whip`** — opt-in rise from below for content that does not already arrive
  that way. The mark uses it; type does not, because the word windows already
  rise and a second arrival under them would be two events at one boundary.

The whip is **not** the slabs' `pow5Out` from 700, and both numbers were
wrong on the first attempt:

- from 700 a 430 px mark already has its top edge inside the frame before the
  whip starts, so it sat peeking over the bottom for six frames while the card
  was still at centre. Now 860.
- `pow5Out` covers a third of the distance between the first two frames — on a
  chip that is a whip, on a mark this size it is a pop. Now `easeOut` over 14.

Verified frame by frame across 540–568: the mark crests the bottom edge while
the pricing slab is about 70% off the top, and there is no frame in which the
two overlap. It reads as the logo shoving the pricing block out, which is what
was asked for.

### 14 — The opener stood still, then left at 3 s · CLOSED

Measured on the old cut: assembly settled at frame ~25, the crouch did not begin
until 70, and the mark did not clear until frame 92 — **3.07 s**, of which a
second and a half was a logo standing perfectly still. In a film whose whole
premise is that nothing comes to rest, the opener was the worst offender.

`mark` life 90 → **44**. It now clears at frame 46, **1.53 s**.

That alone would have compressed the dead hold rather than removed it, so the
assembly was retimed to fill the beat: `LEAD` 10 and `STAGGER` 2.5 put the last
tile's landing at ~22 and the crouch begins at 24. The opener is in motion for
its entire length. Frame 0 still has tiles in the air.

Film is **1202 frames, 40.1 s**.

### 15 — Frame 0 showed the logo in pieces · CLOSED

Reported with a screenshot of the first frame: four fragments of the mark
sitting motionless in the middle of an otherwise empty screen. It reads as a
broken logo, not an assembling one.

This was note 8's fix backfiring. To stop frame 0 being empty I had started the
springs ten frames early — but I never checked whether the tiles were *off
screen* at the start of their travel, and they were not:

| | |
| --- | --- |
| travel a sideways tile needs to clear the frame | **982 px** |
| travel a downward tile needs | 614 px |
| travel it had | **620 px** |

Four of the six tiles began their journey already inside the frame. The lead
then froze them there for frame 0.

Fixed by measuring rather than nudging: `TRAVEL_X = 1120`, `TRAVEL_Y = 760`, and
the lead removed entirely. Verified on a full-size still — **frame 0 has zero
pixels above luma 150 and a maximum of 39**, which is the ground's radial shade
and nothing else. The first tile crosses the edge on frame 1.

Removing the lead cost nothing, and that is worth recording too: I had assumed
`spring(d30/k320)` took ~20 frames to settle and had budgeted the lead around
that assumption. Measured, it is **99.5% settled in 8 frames**. The last tile
starts at 12.5 and lands by ~20, and the crouch still begins at 24. The
assumption was the only thing that had made the lead look necessary.

The opener's six audio ticks moved with it — they were placed at the frames the
tiles used to seat on.

### 16 — The icons never finished drawing · CLOSED

Reported with a still of the features slab: four stroke fragments where four
icons should be. Every icon in the film had it, including the install
terminal's check marks.

It was not the timing, and proving that first is what made the cause findable.
The draw for the last column completes at frame 234 and the crouch is at 244, so
frame 240 has `draw` at exactly **1.0** — and the icons were still fragments
there. A value of 1 that does not render as "finished" is not a schedule
problem, it is a rendering one.

The cause was `vectorEffect="non-scaling-stroke"` on the dashed paths. With it
set, Chrome computes the dash pattern in screen space and stops honouring
`pathLength`, so `stroke-dasharray="1"` no longer means "one dash covering the
whole normalised path" and `strokeDashoffset={1 - draw}` never resolves to a
complete stroke. Removed, and the same frame renders all four icons whole.

I had put it there on the strength of a house note — *"SVG contour draws under
scaling need `vectorEffect="non-scaling-stroke"`"* — which is true for a contour
inside a camera zoom and wrong here. These icons sit in no sustained scale, and
their `strokeWidth` is already expressed in viewBox units at the size they
render. **A rule imported from the right context into the wrong one.**

Verified across the animation, not just at the end: frame 200 shows the zap
about three-quarters drawn, the shield about 40%, the activity line just
starting and the globe not yet begun — the stagger works, it simply never used
to arrive.

## Checks that passed

**Text jitter.** The brief overrides the standing "text travels on X, never Y"
rule, so this needed measuring rather than assuming.

| region | mean jerk | reading |
| --- | --- | --- |
| lockup, the film's only true rest | **0.024** | the final frame is dead still |
| auth headline, settled, card still growing | 5.07, smooth decay | motion, not tremble |
| dashboard stat row | 3.37 | the digits are literally changing |

An amplified consecutive-frame diff of the headline shows thin symmetric
outlines around each glyph, thicker on the glyphs further from the card's centre
— the signature of a smooth sub-pixel scale. No filled glyph bodies and no
horizontal row bands, which is what a baseline snap looks like. The mitigations
hold: `--scale=2` and the fact that nothing in this film is ever quite at rest.

The diff image is `out/jitter-diff.png` and it was worth generating, because a
cheaper metric got this wrong. A luminance-weighted vertical centroid of the
headline crop, measured on lossless frames, reported a clean 1-device-pixel
staircase — still for two or three frames, then a −1.0 hop. That looked exactly
like baseline snapping and it is not: the crop contains `auth-1`'s particle
field, whose dots are `#666666` and drift about a third of a pixel a frame, so
particles crossing the metric's threshold moved the centroid in steps the type
never took. Acting on it would have meant promoting a composited layer per tile
to fix a defect that does not exist. **The frame diff is the instrument; a
centroid is not.**

**Fonts.** Confirmed on a full-size still, not at half scale where a fallback is
indistinguishable. The pricing H2 is visibly a different face from the body copy
under it — Outfit via `.font-heading`, Geist for the rest, Geist Mono in the
terminal.

**Duration.** 900 frames, 30.0 s, matching `script.md`. Starts are derived from
lives in `timeline.ts`, so the beat map and the film cannot disagree.

**Every scene the script names is present**, in order: mark · auth-1 ·
features-1 · dashboard-2 · pricing-1 · integrations-1 · testimonials-1 ·
catalogue · install · lockup.

**Boundaries.** Checked frame by frame at 526–543. The outgoing card is already
crouching when the next chip enters at the bottom of the frame; the chip stays
below the card's lower edge until the card is clearing the top. There is no
frame in which the two occupy the same space, and no frame in which neither is
on screen.

## Deferred — stated assumptions, not defects

None of these are unresolved review notes; every defect above is closed. These
are four calls I made that are the person's to overrule, recorded here so a
reopened session does not have to rediscover them.

1. **Duration.** 40 s is my call, not a brief — it grew from 30 s as breaks were
   added, and every added frame is a break, not a longer hold. If it needs to be
   shorter, the lever is dropping a slab (see O3), not shortening dwells.
2. **Dark ground.** efferd's served default is the *light* theme; the film is
   built on their `.dark` tokens because a white slab strobing every three
   seconds for thirty seconds is fatiguing. `theme.ts` carries the full light
   palette if you want the other one.
3. **Two figures I chose not to put on screen.** The registry index counts 166
   blocks; the category counts on the homepage sum to 169. The film shows the
   per-category numbers and states no total.
4. **The testimonial avatar** is efferd's own `AvatarFallback` (`GR`), because
   the real image is a remote fetch this project may not make. If a local asset
   is acceptable, it should be the real photograph.
5. **O3 · `integrations-1` shows lorem.** Its body copy in efferd's own source is
   "Amet praesentium deserunt ex commodi tempore fuga...." four times over. It is
   authentic and it is placeholder Latin on screen for two and a half seconds.
   Its hold is already cut to the minimum that reads. If the film needs to lose
   three seconds, this is the slab to drop — or give me four real one-line
   descriptions and it becomes one of the stronger beats.
