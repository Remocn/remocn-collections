# Motion — the never-at-rest conveyor

> **Revision.** Two things changed after the first cut was watched, and the
> tables below still describe the tile cycle correctly apart from these.
>
> **The grow is removed.** `1 → 1.08` across the hold is gone. It caused the
> shimmer — a scale creeping ~0.001 a frame re-rasterises everything under it,
> so 1 px borders flicker and hard edges quantise. Integer geometry fixed the
> card's frame and the residue was still there on the content layer, so rather
> than mitigate a third time the effect was cut. What it was for survives
> intact: the data ramps that outlive their tile, the content still arriving at
> the crouch, and the crouch-stretch-launch. Nothing in the film reaches zero
> speed; it just no longer does it by scaling.
>
> **Breaks were added.** Three of them, between groups of slabs. They run a
> reduced version of the cycle — no whip, no morph, no crouch — because a break
> is not a card. Arrival is the word-window device, which already rises from
> below; departure is the same `pow5In` launch off the top. See §Breaks.

## The brief, as given

> First pass: blocking. The icon rises from below, morphs into the full tile,
> holds, slides off the top. It worked and it was completely dead.
>
> Second pass: character. The bounce. The headline splits into words at runtime,
> each word masked and pushed up through its own window on back.out(1.7),
> staggered 0.045s, starting 0.06s before the card lands.
>
> Third pass: don't let anything finish. This is the one that mattered. The
> problem with pass two was that every element completed, and then the next
> thing started. Every card came to rest. Rest is what reads as cheap.
>
> So I overlapped everything:
> - each card grows 1 → 1.05 over 0.86s, igniting with the morph — so it's still
>   growing when it starts to leave
> - before the launch it crouches: scaleY to 0.93, then stretches to 1.05, then fires
> - the outgoing card accelerates off the top on power4.in while the incoming
>   icon whips in from below on power4.out — same axis, same direction, mirrored
>   eases, never in the same place at once
> - the data animations bleed into the exit — counters still counting and the
>   Polymarket bars still growing when the crouch starts
>
> Nothing in the scene ever reaches zero speed. That's the whole trick, and it's
> the difference between the pass-two version and the one I shipped.

This is the film's law. Where it disagrees with the house grammar, it wins, and
the two places it does are noted below.

## Easing — GSAP names, Remotion implementations

GSAP's `powerN` ladder is quad/cubic/quart/quint, so **power4 is quint**. All of
these live in `src/motion/ease.ts` and take normalised `t ∈ [0,1]`.

| name | formula | used for |
| --- | --- | --- |
| `pow5In` | `t⁵` | the launch off the top |
| `pow5Out` | `1 − (1−t)⁵` | the whip in from below |
| `backOut(t, 1.7)` | `1 + 2.7(t−1)³ + 1.7(t−1)²` | every headline word |
| `expoOut` | `1 − 2^(−10t)` | the icon→card morph |
| `easeInOut` | cubic in-out | the grow, the crouch, the stretch |

`backOut(1.7)` peaks at **t = 0.580, value 1.0998** — a 10 % overshoot. That is
the bounce; it is measured, not guessed, because the settle tail after the peak
is where text jitter lives (see *Two rules this overrides*).

Springs are not used for the tile cycle. The brief specifies named eases with
named durations, and `spring()` cannot hit "0.86 s, exactly, ending mid-move".
Remotion `spring()` is still the right tool for the mark's tiles in scene 1,
where the ask is physics rather than a timed curve.

## The tile cycle

One local clock per tile, `f` counted from the tile's own frame 0. Standard tile
life is **90 f (3.0 s)**; the dashboard and the install run 108 f.

| f | phase | what moves | curve |
| --- | --- | --- | --- |
| 0 → 10 | **whip** | chip translateY `+700 → 0` | `pow5Out` |
| 6 → 16 | **morph** | chip 132×132 r28 → card 1400×760 r10.4 | `expoOut` |
| 6 → 15 | content and the silhouette cross-fade, **on the morph's own curve** | | `expoOut` |
| 6 → *crouch* | **grow** | wrapper `scale 1 → 1.08` | `easeInOut` |
| **13** | the card *lands* — `expoOut` is 87% done, which is where the eye calls it arrived | | |
| 11.2 → … | **headline words**, 15 f each, stagger 1.35 f | inner span `translateY 100% → 0` | `backOut(1.7)` |
| 6 → 80+ | rows, controls, then **data ramps that outlive the tile** | | |
| L−20 → L−14 | **crouch** | `scaleY ×1 → ×0.93` | `easeInOut` |
| L−14 → L−10 | **stretch** | `scaleY ×0.93 → ×1.06` | `easeInOut` |
| L−10 → L+2 | **launch** | translateY `0 → −1120` | `pow5In` |
| L−6 | the **next** tile's f 0 | | |

Two of those rows are corrections the first render forced, and both are the
same mistake in different places — **a schedule that ignored how fast `expoOut`
actually is**:

- Content was on its own linear ramp while the card grew on `expoOut`. The card
  is at 82% of full size by frame 9; the content was still at zero. Every
  boundary had three or four frames of a big empty slab, which is an empty
  frame with extra steps. Content now rides the morph's curve.
- The headline's default start was frame −1.8 — 0.06 s before the *tile*, not
  0.06 s before the *card lands*. The entire word push-up therefore played
  during the whip, underneath a content layer still at opacity zero. The
  signature device of the whole brief was running behind a fade for eight
  frames and then appearing already settled. It now defaults to `LAND − 1.8`.

`L` is the tile's life. Overlap between neighbours is **6 frames**, and it is
the launch's fast phase — `pow5In` has moved the card only 3 % of the way at
half time and 40 % at 83 %, so the handoff happens while the outgoing card is
travelling fastest.

**"Never in the same place at once" is a geometry constraint, and it was
checked, not assumed.** At rest the card's bottom edge sits at y +380 in a
1080-tall frame; the chip enters from y +700. Running the two curves against
each other frame by frame, the chip's top edge stays below the card's bottom
edge for every frame of the overlap. It is close — `pow5Out` crosses the 160 px
band between the card's bottom and the frame's bottom in about six tenths of a
frame, which is the whole character of a whip.

### The one honest deviation: how long the grow lasts

The brief grows the card `1 → 1.05` over **0.86 s** and the card is still growing
when it leaves. Their tile lives about a second. These tiles live three, because
there is a dashboard and a pricing table to read.

Holding their *duration* would finish the grow at f 32 and leave 38 frames of a
card at a fixed scale — a card at rest, which is the exact failure the third
pass was written to kill. Holding their *range over the whole tile* would make
the motion imperceptible.

So the grow keeps their **rate** and stretches the **span**: `1 → 1.06` from the
morph to the crouch, on `easeInOut`, whose peak velocity is ≈ 0.0019 /frame —
the same speed as `1 → 1.05` over 0.86 s. The card is still growing when the
crouch begins, and its fastest growth lands in the middle of the hold, which is
where the eye would otherwise start reading a still image.

### The other half of "nothing finishes": the data

The scale cycle alone does not carry a three-second tile. Every tile has at
least one ramp deliberately timed to **still be running when the launch starts**:

| tile | what is still moving at launch |
| --- | --- |
| T1 auth | particle field; the legal line's last word still settling |
| T2 features | the fourth column's icon still stroking on |
| T3 dashboard | all four counters still counting, all seven bars still growing |
| T4 pricing | both prices still counting; the checkline still arriving |
| T5 integrations | the fourth logo tile still landing |
| T6 testimonial | the rule still wiping; the avatar still rising |
| T7 catalogue | the last two count-ups still rolling |
| T8 install | the final `✔ Done.` line lands *during* the crouch |

A ramp that is going to be cut off must never be a ramp whose *value* matters.
Counters read as live because they are unfinished; a price that never reaches
$7.99 would be a bug. So: **prices land, telemetry doesn't.** The pricing
figures complete at f 56 and the *checkline* is what bleeds; the dashboard
counters and bars never complete, because nobody memorises 847.

## The headline device

Per the brief, and it is the one place the film pushes type on Y:

1. Split the headline on spaces at runtime.
2. Each word gets its own `overflow: hidden` window, `height = 1.3 em`, sized by
   the word; the gap between windows is `marginRight`, never a space character
   (a trailing space in a `white-space: pre` inline-block does not collapse).
3. The inner span travels `translateY(100% → 0)` over 15 f on `backOut(1.7)`.
4. Stagger **1.35 f** (0.045 s). Word *i* starts at `land − 1.8 + 1.35·i`, so the
   first word is already climbing 0.06 s before the card lands.
5. `textIndent: 0` on every word span — `text-indent` inherits and an
   inline-block is a block container, so a heading indent would otherwise
   re-apply in front of every word.

## Two rules this overrides, and what pays for them

**"Text entrances travel on X, never Y."** The brief asks for words pushed up
through windows and that is the request. Mitigations, all of them from the same
place the rule came from:

- render at `--scale=2`, which is mandatory here rather than merely standard;
- `willChange: "transform"` on the animated wrapper;
- the travel is fast where it matters — `backOut` covers 90 % of the distance in
  the first 8 of 15 frames, so every half-pixel crossing happens above
  ~2 px/frame. The slow part is the 10 % overshoot tail, ~1.5 px/frame, still
  above the 0.5 px/frame floor;
- and the thing that actually saves it: **the card underneath never stops
  moving**, so the type is re-rastering every frame anyway. Continuous motion is
  the enemy of the pixel-snap tremble. The one place the film comes to rest —
  the lockup — has no Y travel in it at all.

**"Scenes hold perfectly still between transitions."** Directly contradicted by
the brief, deliberately. Removed.

## Breaks

A break shares the belt's law — arrive from below, leave off the top — and
nothing else. `src/breaks/Break.tsx` is the whole shell:

| | slab | break |
| --- | --- | --- |
| arrival | whip (`pow5Out`) then morph (`expoOut`) | the word windows, and nothing else |
| body | a card: fill, 1 px border, radius, shadow | no card at all |
| exit | crouch · stretch · launch | launch only, from `life − 16` |

No whip and no morph is a decision, not an omission. The word-window device
already rises from below; a whip on top of it would be two arrivals where the
boundary wants one. And the missing card is the entire point — after three
seconds of framed UI, **the absence of the frame is the event**.

The one break with no words runs the launch curve sideways: the mark's tiles
fire out on `pow5In` along ±x, wrap off-frame, and spring back from the
opposite side (`d30/k420`, overshoot-clamped). The wrap is a jump from
`+TRAVEL` to `−TRAVEL`, both well outside the frame, so what the eye sees is a
block leaving right and a block arriving left. The first attempt *added* the
outgoing offset to the incoming one, which parked every tile off-screen and
played the beat to an empty frame — one element cannot be in two places.

## Scene handoffs

There are none, and that is the answer to *«переходы должны быть такие чтобы
сцены не заканчивались полностью»*. The film is not a sequence of scenes with
transitions between them — it is **one continuous belt**. No `TransitionSeries`,
no presentation, no crossfade, no cut. Every boundary is the same event: a card
leaving while the next is arriving, on one shared background that never changes.

| boundary | device |
| --- | --- |
| mark → T1 | the mark crouches and launches exactly like a card; T1's chip is already rising |
| T*n* → T*n+1* | crouch · stretch · launch, 6 f overlap with the next whip |
| T8 → lockup | the terminal launches; the mark rises through the same path it left by in scene 1 |
| lockup → end | none. The film lands and stops. |

Because there is no compositing wrapper at any boundary, none of the
`TransitionSeries` traps apply: nothing stays mounted at `presentationProgress
= 1`, no full-frame mask survives its own transition, and no scene is blind at
its local frame 0 — every tile is composed inside a chip before it has arrived.

## The ground

One background for all 900 frames, and it is never cut:

- `--background #030303`;
- efferd's hero shade, verbatim:
  `radial-gradient(35% 80% at 49% 0%, rgba(252,252,252,0.08), transparent)`;
- their page grid — the faded vertical hairlines from `hero-1`, at 1 px and
  `foreground/15` and `border/50`, drifting upward about 9 px per second so no
  frame in the film is identical to the one before it;
- a vignette, and grain at 3 %.

The grid drift is the film's only camera. It does not zoom and it does not cut,
because with a card launching every three seconds any additional global movement
would read as nausea rather than energy.

## Scene 1 — the mark, in this grammar

The opener is the tile cycle run backwards on the logo, so the language is
established before the first product tile.

- f 0: six tiles are **already in flight** — frame 0 is never empty.
- f 0 → 30: they arrive on the grid axes, `spring({damping: 30, stiffness: 320,
  mass: 1})` staggered 3 f, and interlock into the mark. The tiles are the mark's
  real paths, split; nothing is a substitute or a spawned copy.
- f 26 → 76: the mark grows `1 → 1.06`, the same creep every card gets.
- f 76 → 82 crouch, 82 → 86 stretch, 86 → 96 launch. T1's chip rises at f 90.

## Scene 3 — the lockup, and the only rest in the film

The mark whips up on the same `pow5Out`, into the same position it left from.
Then it holds still, and the **letters open out of it** left to right —
`clipPath` on the letter group only, `easeInOut` over 24 f. The mark itself does
not move a pixel, which is possible only because efferd's wordmark file reuses
the standalone mark's path data byte for byte.

The tagline follows in the word-window device, once, and then everything stops.
`willChange` is dropped on the last frames so the final image rasterises clean.
This is the frame someone screenshots; it does not fly away.
