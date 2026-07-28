# The motion language

> The brief this film was built against: *the product is not visually rich, so
> the video has to carry it, and the movement has to be dynamic.* Three
> linearities stand between a Remotion project and that, and they bite in a
> fixed order. Fixing the first two and not the third is the usual reason a cut
> still feels flat after every curve has been tuned.

---

## 0. The axis — where the grammar comes from

The mark is a rocket **plus three separate 45° speed streaks**. LaunchFast had a
travel direction before it had any motion, so the film does not invent one; it
gives that one a job by contrasting it with its opposite.

```
AXIS_WORK    0°     horizontal   plumbing. Sideways, heavy, accumulating.
AXIS_LAUNCH  −45°   the exhaust  fast, exponential, leaving.
```

The film establishes the axis inside the mark itself — the rocket levitates
along it and its exhaust streams down it — and then **withholds it.** The middle
of the cut (`board`, `swap`, `frameworks`) is flat work: sockets fill, occupants
change in depth, a marquee slides sideways. The launch axis returns only at
`launch`, where it takes the ground with it, and from that frame nothing moves
horizontally again.

**The product is the rotation between them.** That is the film's one structural
idea, and every other decision below serves it.

> An earlier cut spent two opening beats on the horizontal explicitly — a week
> rail eaten by plumbing, then a provider ripped out of its socket while five
> wires snapped. Both were removed (the teardown's diagram is the one `swap`
> reuses eighty frames later). The axis contrast now lives in the mark's own
> build and in the `launch` turn rather than in a dedicated act.

---

## 1. Linearity *within* an element

`spring()` instead of `interpolate()` is the first step and also the most common
trap: a default spring on everything has its own monotony, just a rubbier one.
What actually helps:

### Per-property curves — the house rule

> **No two properties of the same element share a curve or a length.**

Opacity rides a short quad ramp (6–9 frames). Transform rides a long exponential
or a damped spring, roughly 3× that length. Matched, the eye reads one flat
event; unmatched, it reads *an object arriving* and then *a light coming up on
it*.

```ts
opacity:   fadeIn(local, at, 8)              // Easing.out(Easing.quad), 8f
translate: `${travel(local, at, 22, 24)}px 0px`  // bezier(.16,1,.3,1), 24f
```

### Exponential, not cubic

`EXPO = Easing.bezier(0.16, 1, 0.3, 1)` covers ~80 % of the distance in the
first ~20 % of the time and spends the rest settling. `Easing.out(Easing.cubic)`
spends its time in the middle. For type and cards that difference is the whole
gap between *editor* and *motion design*, and it costs one line.

`EXPO_HARD = bezier(0.12, 1, 0.24, 1)` is the steeper sibling, used for anything
travelling on the exhaust axis.

### Asymmetric in and out

> **An exit is never an entrance run backwards.**

Every exit in this film is roughly **0.45×** the length of the entrance it hands
to, and it *accelerates* (`OUT = Easing.in(Easing.poly(5))`) where the entrance
decelerated. Symmetric in/out is what reads as a template.

That rule is about **curve and length, not direction** — a distinction the cut
had to learn. `launch` is a travelling shot: six deploy chips visibly flying up
the 45° axis. It used to *stop* there and dissolve into the next beat, which
reads as the film abandoning the move rather than finishing it. **A travelling
shot has to leave on its own vector.** So it now flies on up the axis and off
frame, and the price arrives from below left on the same line — same direction,
but still shorter than the entrance and still accelerating where the entrance
settled. Continuing a vector is not the same thing as running an entrance
backwards.

| | entrance | exit |
| --- | --- | --- |
| curve | `EXPO` / spring | `OUT` (poly-5 ease-**in**) |
| length | 22–30 f | 9–12 f |
| overshoot | on a landing mark only | never |

### Where overshoot is allowed

Exactly two places: `SETTLE_MARK` (damping 12) for a single mark landing, and
nowhere else. `settle`'s incoming scale is **overshoot-clamped** — it drops from
1.24 and lands, it does not bounce. Bounce on a B2B developer product reads as
a toy.

---

## 2. Linearity *between* elements

### Compressing stagger

`delay = i * k` is linearity in another dimension — it just moves the metronome
from time to index. Everything here uses:

```ts
stagger(i, base, power = 0.78, jitter = 1.4)
  = Math.pow(i, power) * base + (random(`${seed}-${i}`) - 0.5) * 2 * jitter
```

Gaps **shrink**, so a run of six accelerates into its last member. The jitter is
1–2 frames of deterministic scatter (Remotion's seeded `random`, identical every
render) and it is what kills the machine cadence.

The mirror, `staggerOut` (power 1.3), makes gaps **grow**, so a run decelerates
and lands heavy on its last member. It is the right stagger for a failure rather
than an arrival — it carried the wires snapping in the cut teardown beat and is
kept in `motion.ts` for the same job.

### Follow-through

Children lag their parent by 3–6 frames **and use a different spring**.
`SETTLE_SOFT` (damping 26, stiffness 88) is looser than the parent's `SETTLE`
(17 / 130). An icon inside a card must not move on the card's curve.

The clearest case is the mark itself: the rocket lands on `EXPO`, then the three
streaks arrive on `SETTLE_SOFT` with a compressing stagger, travelling *from
where the rocket just was*. That is follow-through written into the logo's own
anatomy.

And it is why the reveal's exhaust is not an exhaust *effect*: the mark already
contains exactly three exhaust shapes, so the engine firing is those three
sliding out along the axis and back on **8 / 10.5 / 13-frame periods**, and the
finished logo is the same three shapes with the sine blended out to 1.

> **If a brand's mark already contains its own motion, animate that — do not
> draw a substitute for it, and do not spawn copies of it.** Two intermediate
> versions got this wrong: first hand-drawn 45° lines, then a particle stream
> made of the traced streak paths. The stream was closer but still additive;
> what the mark wanted was for its own three parts to move.
>
> If you ever do need a stream of filled glyphs: **space the phases (`i / n`)
> and keep speed variance under ±10 %.** Random phases clump into a blob, and
> wide speed variance re-clumps an evenly spaced stream within two cycles.
> Neither bites with hairlines, both bite immediately with solid shapes.

Non-harmonic periods matter here. 8 / 10 / 12 re-sync every twenty-four frames
and the eye reads a pulse; 8 / 10.5 / 13 drift for the whole beat.

### An arc has a source; a fade does not

`rating` throws its five stars in on parabolas rather than fading and scaling
them up. The reason is worth stating as a rule, because fade-and-scale is the
default that every other entrance in every other film also uses:

> **Fade-and-scale has no direction, no weight and no source.** Five of them in
> a row are five identical nothings. An arc has all three — it comes from
> somewhere, gravity acts on it, and it arrives — so a tossed five-star rating
> reads as a score being *given* rather than a graphic being *displayed*.

Build it from one flight parameter, not two animations: `x` eased-out, and the
same parameter through `4t(1−t)` for the hump. Two separately-timed animations
that happen to look like an arc will drift apart the moment either is retuned.
Rotation gets its own, springier curve so the spin settles *after* the position
does — a star that stops turning the instant it lands was placed.

### Anticipation

Two to four frames of counter-move before the real one. The cheapest way to make
a move look authored rather than generated — and it **only reads on elements
already on screen**, because during an entrance the anticipation window is spent
off-frame. Entrances therefore pass `anticip = 0`.

Used on the framework marquee, which pulls back three frames before every jump.

---

## 3. Linearity of the *composition* — usually the real problem

If flatness survives everything above, the cause is not easing. It is that the
video delivers information at a constant rate.

### Unequal scene lengths

```
132 · 118 · 100 · 66 · 60 · 76 · 92 · 92
```

Never a round number, never twice the same. A cut where every scene is 90 frames
has a pulse the viewer learns by the third scene, and after that they are
waiting rather than watching.

### Held beats

Beat 3 (`swap`) holds every wire and dependent perfectly still while only the
socket's occupant changes. After each payoff there are 15–20 frames where the
camera is the only thing moving.

> **Still geometry is not the same thing as a still frame.** That scene now runs
> a short bar down each dotted wire, socket → card, on five non-harmonic
> periods (29–43 frames), and the card acknowledges it with border contrast
> alone — no scale, no lift, no shift. Nothing moves by a pixel, so the argument
> the stillness is making survives intact; but a diagram that holds perfectly
> still for a hundred frames reads as a diagram, and one with traffic on it
> reads as an app. When a held beat feels dead, look for something to send along
> the geometry before you agree to move the geometry.

### The camera as its own layer

```ts
camera(local, dwell, depth, amount)   // linear 1 → 1 + amount, split by depth
```

A slow push (2.4–5 %) runs under every scene whether or not the content moves,
split by depth — backdrop takes the full amount, midground ~⅔, foreground ~⅓ —
so a completely still frame still has parallax in it. **This is what a held beat
is made of: nothing animates, and the shot is not dead.**

### A different mechanism at every boundary

```
wipe ↗ → push (depth) → slide → → flick ↗ → flick ↗ → slide ↑ → wipe ↗ (dragging)
```

Seven boundaries, **no two adjacent alike** — varied by *direction* as well as
by kind. If every transition is fade+slide the rhythm is predictable by the
third scene no matter how good the easing inside each scene is.

The two flicks are the one deliberate exception: they are the same shot's
entrance and exit, and bracketing a travelling shot with the vector it travels
on is the opposite of a template. `{ kind: "flick", solo: true }` is the variant
with no ground front — with the same tone on both sides there is nothing to
carry, so the outgoing scene is allowed to fly the whole way off instead of
being fast-faded out from under a sweeping edge (a flick that *does* carry the
ground has to clear its unmasked outgoing content before the front lays the new
ground down underneath it).

The last seam is the opening device again — the only repeat in the film, closing the bracket it
opened — but it does a different job the second time.

### A front with nothing behind it is a curtain

The outro's wipe originally just *uncovered* the lockup where it already sat,
and it read as the scene appearing out of nowhere. A wipe reveals; it does not
by itself move anything.

`{ kind: "wipe", drag: true }` makes the front **haul** its incoming scene in
behind it — up the launch axis from below left, 560 px, over a 34-frame
boundary. Two details decide whether that reads as pulling or as painting:

- **The content lags the front.** `FRONT` is `bezier(.42, 0, .24, 1)`; the drag
  is `bezier(.5, 0, .25, 1)`, so at the halfway point the front is ~62 % across
  and the content ~50 %. A spring here finished the climb by 60 % of the
  boundary and then sat waiting, which reads as arriving and stopping.
- **The mask must not travel with the content.** A CSS mask is resolved in its
  element's own box and only then mapped to screen by that element's transform,
  so a mask and a `translate` on the SAME element put the front on a different
  line from the one the ground is drawing — off by exactly the travel distance.
  The sequencer therefore wraps every scene in two layers: an outer one that
  carries the mask and is never transformed, and an inner one that carries
  everything that moves.

### Land the last frame

`outro` has **no exit animation at all.** An earlier version flew the mark off
the top right on the launch axis while everything else cleared underneath — the
film's last move being the brand's own axis, which is a good sentence and was a
glitchy scramble to watch. **The last frame of a film is a frame someone
screenshots.** Land the mark and hold it.

### The title builds on one clock, not across a cut

An earlier version split the logo build across two beats with a hard match cut
in the middle — a dotted ring that stalled part-way round, then a cut to a
finished disc. It read as broken, for three compounding reasons: the ring never
closed, the cut swapped one object for another rather than continuing one, and
the flex row still reserved its sixty-pixel gap for a zero-width wordmark, so
the whole lockup landed left of the ring it grew out of.

The rule that came out of it: **a build is one clock.** Ring fills → rocket
arrives and flies inside it → ring keeps filling underneath the flight → ring
closes → floods to the disc → word opens. Nothing is handed between beats, and
the only thing that changes centre is the thing the viewer is watching change.

---

## The invariants every boundary obeys

1. **The plate never travels.** Content moves; the ground either cross-fades in
   place or is carried by a wipe front. Sliding a flat colour edge across a fine
   dot lattice tears.
2. **A wipe masks the content, not just the ground.** Cross-fading two contents
   underneath a moving band is what makes a wipe read as a decorative overlay on
   a dissolve.
3. **Blur is always tied to scale.** Softening without shrinking reads as out of
   focus, i.e. as a defect; softening *and* shrinking reads as distance. Capped
   at 11 px.
4. **Boundaries compose, they do not override.** A scene can be exiting through
   one boundary while still inside the tail of the one that brought it in — the
   sequencer multiplies opacities, concatenates transforms and intersects masks
   rather than letting the later one win.
5. **Only `dwell` is screen time.** A longer boundary eats the dwell on both
   sides of it, which is the easiest way to accidentally shorten a scene you
   thought you had lengthened.

---

## The negative list

No letter-spacing. No uppercase. No eyebrows, no badges, no pills, no
install-command chips. No pulsing, no breathing, no looping ambient. No scene
carries more than one line of type, and no scene is a bulleted list — every
feature in this film is a diagram or it is not in the film.

Provider marks keep their own colours, always.
