# Introducing Creem — motion design

1920×1080 · 30fps · 900 frames · 30.0s · silent · **one continuous take, no cuts**

---

## Why this is the fourth cut

Three complete films were built and rejected before this one:

1. feature cards with press/wave/split transitions — *"переходы резко и рвано"*,
   *"не нравятся выходы через разбор на слои"*, *"скучно"*
2. a narrative purchase with the mascot — *"слишком медленно"*, *"скучно"*
3. a deck of landing-page cards dealt by the mascot — *"тоже всё плохо"*

All three had the same thing in frame: **a rectangle with a headline that things
slid onto.** Only the wrapper changed. A mascot standing next to the rectangle did
not help, because the mascot was standing still too.

So this cut has **no panels in it at all.** It is a physical place with gravity,
two circular protagonists, and headlines that are objects in that place rather
than captions over it. The gag and the pitch become the same event — you cannot
show "we handle your tax paperwork" on a card, but you can bury somebody in it and
then take it away.

---

## The film

| | frames | |
|---|---|---|
| **title** | 0–92 | "Sell software globally." slams in word by word. Then the camera **drops out of the sky into the world** and lands |
| **the mess** | 92–222 | paper falls, piles, buries the Creemie to the eyes. Rubber stamps hit it — VAT, FILING, 100 COUNTRIES |
| **the funnel** | 196–292 | "Zero tax headaches" slams over the pile. The **mark erupts out of the ground at building scale** and sucks the whole pile down its throat |
| **the coin** | 300–396 | a shadow arrives on the ground first, then a **$29 coin** falls out of the sky and goes down the funnel. The second protagonist |
| **the split** | 396–470 | one payment out as **two**: $6.09 flies off and is stamped FILED, $29.00 arcs out and lands. "total peace of mind" — act 1's line, completed |
| **the rain** | 560–764 | it is not one payment. Fifty-eight of them converge on the same mouth from every direction while payouts stack up beside the hero. The camera pulls back to 0.72 so act 3 is a genuinely wider shot than act 2 |
| **the close** | 764–900 | the funnel **shrinks and walks to the centre of the frame, becoming the mark**. The wordmark opens beside it, the ground sweeps violet on the brand's own wave, `creem.io` appears |

Two protagonists, arriving at different times, and both are circles in the same
material — a white one and a peach one. That rhyme is what makes the coin legible
as a character the instant it lands.

---

## The brand find this rests on

Creem's `<body>` class is literally **`neo-brut`**: a solid fill, a thick `#151617`
border, and a hard offset shadow with **zero blur**, on a named quantised scale
(`shadow-nb-*` → N ∈ {1,2,3,4,5,6,8}). Depth is one integer on one fixed 45°
vector. Everything in this world is built from that material — sheets, stamps,
coins, the funnel — so the place is unmistakably this brand even with no interface
on screen.

And **the mark is a funnel**. Trace `creem logo_black_full.svg` and it is a
downward triangle with a diagonal slot cutting a thin inlet off the main body,
narrowing to one point. For a merchant of record — money in from everywhere, one
payout out — the logo is already a diagram of the product. The film simply builds
it at the size of a building and lets it do that job, then shrinks it back at the
end. **It is one object the whole way through; nothing is ever swapped.**

---

## Physics

`world.ts`. **Analytic, not simulated** — there is no rigid-body physics package
for Remotion and there must not be one: every frame renders independently and
possibly out of order, so a stateful simulation would answer differently depending
on which frames were rendered first. Everything is a closed-form function of
`(frame, index)`.

**Deterministic, not random.** No `Math.random`. Per-object variation comes from
`hash(i)`, a plain integer scrambler — same index, same value, every render.

**Gravity leans 20° off vertical**, toward down-right, so the fall agrees with the
brand's 45° shadows. Not 45°: a world where things fall at 45° reads as a world
tipped on its side.

---

## Weight

The user's note on the first act-1 pass was *"линейное появление сцены — нужен вес,
инерция"*, and it was right. The camera fell on a pure `powIn` and **stopped
dead**. Acceleration without arrival. Nothing that falls stops without an impact.

Three things fixed it:

**1 · The landing rings on three axes.** A decaying cosine on Y, another on X, a
third on scale, at different frequencies so the axes never move in lockstep.
Measured off the render by tracking the hero's screen position:

```
86–91   −36 −38 −39 −41 −42     the fall accelerating
92      −81                     IMPACT — the camera overshoots
93–96   +11 +17 +15 +9          recoil
97–101  −5 −7 −7 −4             back the other way
102–109 +2 +3 +3 +1 +1 −1 −1    ringing down to rest
```

−62px, not −30: at 30 the recoil measured as an impact without reading as one.
Finite, gone in 26 frames, never repeats.

**2 · Parallax.** The sky and the title travel 0.78× what the ground does, so
during the drop the title visibly lags behind the world rushing past it. With
every layer on one speed a fall is a single sliding image, not a camera moving
through a space.

**3 · Everything else arrives the same way.** The funnel does not glide up, it
erupts past its height and rings back. The payout is thrown, not dropped. The
paper has real kinematics and settles without bouncing, because paper does not
bounce.

---

## The camera

One rig, absolute frame, never reset. Still at zoom exactly 1 for every read; it
moves through the drop, and then four sin-eased moves with zero velocity at every
joint — a push toward the funnel as the coin comes down, a lean left when the tax
is thrown away, a pull-back to 0.72 for the rain, and a settle to centre for the
close. Small numbers: the frame is already full of moving objects and a big camera
move on top of them is nausea.

**It never translates across a ground change**, and the world's planes are
`W + 1400` wide because at 0.72 the frame sees 2667px of world — at `W + 400` the
composition root showed as violet bars down both edges.

---

## Things that were wrong on screen first

- **The camera fell the wrong way.** The ground slid DOWN over a violet root,
  which is not a camera move, it is a curtain, and it read as one.
- **The horizon sat exactly where the camera lands**, so its ±26px wave crest hung
  in the top of the frame for the rest of the film. Moved to −300. Verified: 0
  violet pixels in the top 40 rows.
- **The slam overshot ×1.18**, and since a scale does not change a layout box it
  spilled into the neighbouring word — for four frames the line read
  "Sellsoftware". ×1.10.
- **The payout coin had nowhere to fall**: the funnel's point already sits on the
  ground, so a coin dropping out of it just sat at the tip. Now it arcs out right.
- **The close was assembled by eye** and the character stood in front of the
  lockup. The mark's final position is now computed from the lockup's own geometry
  (558×121 viewBox at size 168 → the mark's box is x 572.5…740.5, y 386…554, so
  the funnel's bottom-centre target is (656.5, 554)); a few pixels out and the
  mark visibly jumps at the handover.
- **The mark kept its extrusion at the close**, giving the final frame a doubled,
  misregistered logo. The real mark has no shadow.

---

## Fixed after review

- **The funnel's throat "glow"** was a peach ellipse at `cx 59 cy 98` in a 121-unit
  viewBox — at 680px that renders as a flat peach blob stuck to the bottom of the
  mark. Deleted: the gulp already says something went through, and this brand has
  no light effects anywhere in its system.
- **The headlines landed on the V.** The funnel is now 680 tall rather than 760,
  putting its top edge at world y 330 — which through the camera at every headline
  beat sits at screen 326…330. The three slams were moved to tops of 110, 110 and
  96. Verified by sampling the band for violet: 0 pixels at all three.
- **The second protagonist had no face**, so it read as a prop — *"а где второй
  персонаж, я не вижу"*. The Creemie is a circle with a face; the payment had to be
  one too, or the rhyme between them is invisible. It now has eyes and a mouth at
  every beat it is on screen, and after the split it **rolls over and stands beside
  the Creemie for the rest of the film**. Two protagonists is only true if both are
  still there at the end.
- **The payout landed at y 1050**, i.e. with its lower half off a 1080 frame. Its
  arc now launches from 940 and lands at 880.

## Known weakness

From roughly 6s to 26s the composition is "large violet V on the right, small
character on the left". The camera moves and the pull-back for act 3 break it up,
but it is the one place the film still repeats itself, and it is the first thing
to attack in a next pass.

---

## Render

```sh
npx remotion render src/index.ts Main out/Main.mp4 \
  --scale=2 --crf=15 --x264-preset=slower --jpeg-quality=95 --gl=angle
```

## Files

```
src/act1.tsx          the whole film — one continuous take, all beats
src/world.ts          gravity, deterministic hashing, the suction
src/props.tsx         sheet · stamp · coin · funnel — the physical objects
src/slam.tsx          kinetic type: a hard on, then a five-frame settle
src/brand/creemie.tsx Creem's own mascot, rigged
src/brand/logo.tsx    the real logo paths
src/brand/wave.ts     the horizon
src/theme.ts          the register, read off the compiled stylesheet
src/motion.ts         curves and springs
src/fonts.ts          Gasoek One + Geist, gated on delayRender
```
