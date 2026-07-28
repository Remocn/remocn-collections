# MOTION — the grammar for remocn ✕ LaunchFast

LaunchFast's page is monochrome and almost completely still. A film about it has
exactly one register left to work in, so **motion is carrying the whole brand** —
there is no colour to fall back on and no illustration to hide behind.

There are **three separate places a cut goes flat**, and they need three
different fixes. Swapping `interpolate` for `spring` addresses part of the
first one and nothing else; a default spring on everything is its own monotony,
just a rubberier one.

---

## 1 — Flatness *within* one element

Owned by `src/motion.ts`.

### Two properties of one element never share a curve or a length

This is the single most important rule in the film. If opacity and translate run
the same 20 frames on the same bezier, the brain reads **one flat slide** no
matter how good the bezier is, because there is only one event to perceive.
Split them and there are two, and the element acquires weight.

```ts
const y  = travel(local, at, 24, 11);        // long, exponential
const op = fadeIn(local, at, 8);             // short, quadratic
```

Transform rides a long expo or a damped spring; opacity rides roughly a third of
that length on a quad. Never the reverse, never matched.

### Exponential, not cubic

```ts
export const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
```

~80% of the distance in the first ~20% of the time; the rest is settling.
`Easing.out(Easing.cubic)` reads like an editor's default precisely because its
deceleration is gentle enough to still look like constant speed at 30fps.

### Entrances and exits are asymmetric

Entrances are long and may overshoot. Exits are **steeper and shorter** —
`Easing.in(Easing.cubic)`, about 60% of the entrance length. Real things arrive
with effort and leave without ceremony; identical in/out is the tell of a
generated cut. Nothing in this film uses the same curve in both directions.

### Overshoot is rationed

`SETTLE_MARK` (damping 12) is used by exactly two things in 642 frames: the
rocket landing in the reveal, and the five stars in the CTA. Overshoot on more
than one element per scene reads as bounce, and bounce reads as a toy.

---

## 2 — Flatness *between* elements

### Stagger compresses, and jitters

`delay = i * k` is linearity again — it just moves the metronome from time to
index, and eight items on a linear stagger tick like a clock.

```ts
Math.pow(i, 0.8) * base + (random(`${seed}-stg-${i}`) - 0.5) * 2 * jitter
```

`i^0.8` bunches later items together so the group **lands** instead of counting
itself out. The jitter is 1–2 frames, seeded (`random`, never `Math.random`), so
renders stay deterministic — enough to break the machine cadence, small enough
that nobody can point at which item is late.

There is also `staggerOut` (`i^1.22`, expanding) for things that fan **out** —
the rocket's streaks use it, because using the compressing one for an outward
move makes the group look like it is being sucked back in.

### Follow-through

A child is late by a few frames **and rides a different curve**. Both halves are
required: same delay with the same curve is just a translated copy of the parent
and the pair still reads as one rigid object.

The reveal is the worked example. The rocket lands on `SETTLE_MARK`; its three
streaks start after it has already stopped, travel in from up-right along the
45° axis — from where the rocket just was, so they read as its exhaust rather
than as three new objects — and ride `SETTLE_SOFT` (damping 26). That is the
mark's own anatomy, not a transition applied to it.

### Anticipation

2–3 frames of counter-move before the real one. The cheapest single thing that
makes a move look authored: physically a wind-up, perceptually a cue that lets
the eye *follow* the move rather than merely notice it.

**Only meaningful for elements already on screen.** For an entrance the
anticipation window is spent off-frame where nobody can see it — it costs three
frames of dead air and buys nothing. In this film it is used on the socket cards
in the swap scene, which dip slightly in depth for three frames before their
occupant is dealt off — a wind-up in the same axis as the move it precedes.

### Depth is a place, not an effect

The socket swap happens in **depth**, and that is a semantic choice before it is
a visual one. A lateral eject says "that object left and a different one arrived
from somewhere else" — two locations. LaunchFast's whole claim is the opposite:
the socket is one location and what is plugged into it changes. So the front
mark is dealt forward past the viewer while the next rises out of the blur
behind it.

**Blur is always tied to scale.** A mark that softens without shrinking reads as
out of focus — as a rendering defect. A mark that softens *and* shrinks reads as
further away. The radius tops out around 11px; large blur radii are their own
kind of cheapness and are on the house list.

**Nothing is parked behind at rest.** Two attempts at a standing visible stack
both failed the same way: a logo held at low opacity behind another logo is not
legible as a logo. At a small offset it was a coloured halo around the front
mark; at a large offset with two cards it was two coloured smudges in the corner
of every card — permanent clutter, in a film whose only colour is other people's
brands, to say something the roster row already says by name. The deck is
therefore implicit: one sharp mark at rest, and depth becomes visible only
during a swap, which is when it means something.

### The sockets run on mutually-prime periods

The three socket rows in the swap scene cycle on **29 / 34 / 41** frames with
different phase offsets. Three sockets on a shared 30-frame clock is a metronome
with three arms: the eye locks onto the beat within two cycles and stops looking.
On staggered periods the swaps never line up twice in the shot, so there is no
pattern to learn.

---

## 3 — Flatness *between scenes*

Usually the real problem, and no amount of easing reaches it.

### Dwells are all different

```
58 / 104 / 76 / 92 / 132 / 84 / 88 / 168
```

No two the same, a 2.9× spread, long shots deliberately adjacent to short ones.
A film whose shots are all 90 frames delivers information at a constant rate, and
a constant rate is experienced as monotony however good the individual shots are.

The longest shot is the swap (132) because it is the product; the shortest is
the hook (58), because an opener is a line to be got through.

Several of these were retuned after watching the cut rather than reasoning about
it. Positioning went 92 → 68 → 76: a shot containing nothing but a paragraph
cannot hold for fifty still frames, because a hold is only legible against
motion and past about twenty frames the viewer stops reading and starts waiting;
it came back up to 76 once its boundaries grew from 8 to 20+ frames each. Proof
went 62 → 84 for the opposite reason: its count-up cannot start until the slide
has put the plate on screen, so the whole climb lives in the back three-quarters
of the shot and needs the room.

**Longer boundaries eat dwell.** Replacing two 8-frame hard cuts with 22- and
24-frame slides took 30 frames out of the middle of the film, all of it from the
two scenes either side. Week and CTA were both extended to compensate — a dwell
number means nothing on its own, only `dwell − in − out` is screen time.

### Every scene holds

Content finishes arriving well before the dwell ends. Those still tails are not
dead air — they are the only reason the busy scenes read as busy.

### The camera stops

```ts
interpolate(local, [0, dwell * 0.45], [1, 1 + amount * k], { easing: Easing.out(Easing.quad) })
```

A slow push that **decelerates into a full stop at ~45% of the dwell**, then
holds. A camera that creeps for the whole shot fights the eye exactly when the
viewer is trying to read, and because a linear creep never announces that it is
finished, the frame never reads as settled. The deceleration is what makes the
lock legible; the stillness afterwards is what makes the hold deliberate.

It is **parallaxed by depth** (backdrop 1.0, midground 0.62, foreground 0.3 of
the amount). Uniform scale on everything is a zoom; differential scale is a
camera.

**The camera only ever touches backgrounds.** It is never allowed to wrap type —
a slow scale over text is the classic Remotion jitter. There is deliberately no
lateral-drift export: a sideways creep during a hold tracks nothing, arrives
nowhere, and pulls the line being read out from under the reader.

### Boundaries changed mechanism; now they change direction

The first cut of this film had five mechanisms across seven boundaries, on the
principle that repeating one teaches the viewer the grammar and they start
predicting instead of watching. Two of those five were an `invertCut`: a hard
cut through two frames of `filter: invert(1)`, which on #ffffff paper with
#0a0a0a ink produces black paper with white ink — **the LaunchFast mark**, a
white rocket on a black disc, blown up to fill the frame. The transition was
the logo.

On paper that is the best idea in the film. Watched rather than reasoned about,
it did not read as a cut: it read as **the scene switching with no transition**,
twice, in the middle of a film whose every other boundary travels. Two frames is
below the threshold at which the eye registers an event as authored, so all the
argument bought was a subliminal flash nobody could name.

It is gone. A boundary that has to be explained before it can be seen is not a
boundary, it is a caption.

What replaced it is not less varied — it is varied along a different axis.
Instead of five mechanisms it is one family, distinguished by **direction**:

| boundary | move | reading |
|---|---|---|
| reveal → positioning | `settle` | depth, not the picture plane — a change of subject |
| positioning → week | drop ↓ | the dark plate comes down: night falling |
| week → swap | slide ← | out of the dark sideways, not the entrance reversed |
| swap → count | rise ↑ | the number comes up into place |
| count → price | slide → | back across for the CTA |

No two adjacent boundaries share a direction, and the two rises are separated by
a lateral slide. `settle` is the family's third member and exists precisely so
this can be true: it works on scale rather than position (A shrinks to 0.84 on a
pow-5 over six frames, one frame of gap, B drops in from 1.24 on a spring), so it
reads as a change of subject while the lateral slides are free to mean an actual
change of place.

The two `streakWipe`s bookend the film, and the last one reverses to 45° so the
final move is back up the exhaust axis the cut has travelled down throughout.

### The background does not move. The content does.

A `TransitionPresentation` receives the scene as one opaque `children`, so the
natural thing is to translate the whole `AbsoluteFill` — plate included. On the
four boundaries where both stages are white paper nobody can tell. On the two
that touch the black week scene, a 100%-contrast black/white edge swept across
the frame over a field of fine dotted rules, and it tore.

So the plate is **pinned and cross-fades**; only the content travels. Every
scene is two layers (see `Stage` in stage.tsx):

- **plate** — flat colour, the dotted axis field, grain, vignette, and the
  camera push. Never moves at a boundary; only its opacity changes.
- **content** — everything the scene is about. Travels.

**Three phases, not two.** "Fade the plate faster than the content moves" is the
right instinct but insufficient on its own, because a black→white cross-fade
passes through mid-grey, and any content on screen during that window loses
contrast — white type greying out, black type greying in. Grey-on-grey for two
frames looks worse than the seam it replaced. So:

```
0 ──────────── 0.42 ────── 0.56 ─────────────── 1
   content out    plate         content in
   shove + fade   crossfade     spring + fade
```

The plate changes in a gap where **no content is on screen at all** — roughly
four frames of plate against ten of content travel. The empty middle is also the
boundary's breath, and it is the only place in the film where the frame is
deliberately bare.

Because the presentation cannot reach inside its own `children` to separate the
two layers, the split is handed down by React context and applied by `Paper` /
`Dark`. Outside a boundary the context is identity, so a scene still renders
correctly on its own.

#### Nested boundaries must COMPOSE, not override

`TransitionSeries` wraps any scene that is both entering and exiting in **two**
presentations, with the *exiting* one on the outside:

```
<NextPresentation direction="exiting">      <- into the NEXT scene
  <PrevPresentation direction="entering">   <- from the PREVIOUS scene
    <TheScene />
```

So a naive `<Provider value={mine}>` from the inner presentation silently wins —
and the inner one is the *entering* transition, which for the whole back half of
a scene's life sits at `presentationProgress === 1`. The symptom is that every
scene's EXIT does nothing at all: the outgoing content never shoves and never
fades, because a finished entrance overwrites it with identity every frame.

This is the context-shaped version of the tail-guard rule, and it is far harder
to spot, because both boundaries look correct in isolation and the bug only
appears where two overlap on one scene. Multiplying the opacities and
concatenating the transforms fixes it and is safe in both directions: an
entrance at p=1 and an exit at p=0 are both exactly identity.

### A slide hides its incoming plate for the first half

`slideRise` holds the arriving content off-frame until p=0.56, so a scene
entered that way is invisible for roughly the first twelve frames of its
boundary. Its
content must either be **static structure** — simply revealed, which is how the
week bar and the socket board work, and is the better answer because a plate
carries whatever is printed on it — or **start at that frame**. Content timed
from local 0 plays its entrance where nobody can see it. That is what made the
first version of the proof beat count from 0 to 106 behind its own transition.

Scenes a *wipe* reveals are the opposite case: a wipe uncovers progressively, so
those need content at local frame 0 or they show a blank plate.

---

## Standing constraints

- **Text travels horizontally, never vertically.** A browser snaps a glyph's
  baseline to a whole device pixel, so the sub-pixel part of a Y translate cannot
  be drawn — the line holds for several frames and then clicks a full pixel.
  Horizontal advances keep sub-pixel precision, so the identical curve that ticks
  on Y is smooth on X.
- **One `translateX` on the whole run**, with the stagger living purely in
  per-word opacity. Per-word X travel slides neighbouring words through each
  other: on Y words pass over each other's empty space, on X they share the line
  box.
- **Travel windows are clipped shorter than fade windows**, to keep a move above
  ~0.5px/frame. Every entrance here is an expo-out, and its long decelerating
  tail is exactly the sub-pixel zone where a glyph raster starts clicking.
- **Anything that contains text moves on X too** — the socket cards, the week
  bar. Those are the ones that get missed.
- **Tail guard.** A `TransitionSeries` entering presentation stays mounted at
  `presentationProgress === 1` for the whole rest of the scene. Every decorative
  layer is gated on `p < 1`.
- **Fade-based boundaries need `at={0}` content.** `lift` zeroes the outgoing
  scene at p=0.3 but does not reveal the incoming one until p=0.34, so for a beat
  whatever sits on the incoming plate IS the frame.
- No letter-spacing, no uppercase, no eyebrows, no badges, no pills, no
  installation pill, no pulsing, no glow, no gradient text, no `+` suffix on
  numbers.

---

## The diagonal-push trap

The diagonal two-plate push this describes is **no longer in the film** — it was
replaced by `slideRise` into the number scene, because two full-frame sheets of
the same white paper sliding past each other on a 45° axis have almost no
visible seam, and what the eye actually got was a large soft shape drifting for
most of a second with no clear before or after. A push needs an edge to be a
push.

The arithmetic is kept because it is not obvious, it cost real time to find, and
it applies to any diagonal move on a non-square canvas.

`translate(x%, y%)` resolves each percentage against the element's **own** axis —
x against 1920, y against 1080. So a displacement of `d%` along a 45° unit vector
advances a plate by

```
d/100 · (1920·ux² + 1080·uy²) = d/100 · 1500  px
```

along that axis, while the frame's extent along the same axis is

```
|1920·ux| + |1080·uy| = 2121 px
```

Full clearance therefore needs **d ≥ 141**, and the intuitive `100%` leaves the
incoming plate already a quarter of the way on screen at p=0.

The same asymmetry is why `streakWipe` scatters its streaks in screen space and
projects them onto the gradient axis with CSS's own formula
(`|W·sinθ| + |H·cosθ|`, centred on the box) instead of placing them in
`(along, across)` coordinates and projecting back. Going the other way puts the
band on a different line from the one the mask is actually cutting.
