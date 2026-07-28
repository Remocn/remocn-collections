# introducing-launchfast — the cut

**LaunchFast** ([launchfa.st](https://www.launchfa.st/)) — production-ready SaaS
starter kits for Astro, Next.js and SvelteKit, by Rishi Raj Jain. 1920×1080,
30 fps, **914 frames (30.5 s)**, silent.

Positioning read off the live site on 2026-07-28: *"Launch your SaaS without
rebuilding auth, payments, and infra from scratch"*, sold on **no provider
lock-in**, a one-time $49 licence (or $99 for all three kits) and lifetime
updates.

Arc: **title → mechanism → proof → CTA.** An earlier cut opened on two problem
beats (a week rail eaten by plumbing, then a provider ripped out of its socket
while five wires snapped). Both were removed: the teardown's diagram — socket,
wires, five dependents — is the same one `swap` uses eighty frames later, and a
shot that pays off twice spends its surprise the first time.

Every line of type in the film is LaunchFast's own copy or a compression of it.
Nothing is invented, and no scene carries more than one line.

---

## The register

Captured from the site's compiled stylesheet, not eyeballed.

| role | token | value |
| --- | --- | --- |
| brand | `--color-branding` / `--color-launchfast` | **`#000`** |
| paper | `--color-background` | `#fff` |
| ink | `--color-foreground` | `#0a0a0a` |
| muted | `--color-muted-foreground` | `#737373` |
| accent | `--color-amber-500` | `#f59e0b` — **one** class on the whole homepage, on the star rating |
| type | | Inter 400 / 500 / 600, sentence case |
| texture | | `border-dotted`, on the header and every card |

**The brand colour is black.** The favicon is served as `purple-icon.png` and
decodes to pure black and white — the purple is a filename, and a summary of the
page will confidently tell you otherwise. Always decode the asset.

**The design thesis follows from that.** A product whose entire pitch is "bring
your own provider" has no colour because **the colour is what you plug into it.**
So the film is drawn in ink and dotted rules, and every hue on screen arrives
inside somebody else's mark — Stripe, Supabase, Cloudflare, PostHog. Nothing is
tinted to match a palette; the marks not matching is the point.

**The one texture is promoted.** `border-dotted` goes from a border style to the
ground itself: a dot lattice. It reads as graph paper on white and as a starfield
on black — the same drawing, two meanings — which is what lets the film travel
from the desk to the sky without changing its material.

---

## THE FIND

The mark, traced off the favicon (threshold → connected components → Moore
boundary → Douglas-Peucker), is **four shapes: a rocket in a black disc, plus
three separate speed streaks** trailing its lower left. Every scanline of every
streak steps exactly −1 px in x per +1 px in y — they are 45° slashes.

**The logo is an object plus its own motion blur.** The brand had a travel
direction before it had any motion. And because the streaks are separate
components, the reveal writes itself: the rocket lands, then the streaks arrive
after it, from where it just was, on a looser curve. Follow-through by anatomy,
not by effect.

That axis is the film's argument — see `MOTION.md`.

---

## The beats

Lengths are `dwell` only; a boundary eats the dwell on both sides of it.

| # | id | dwell | ground | enters by | says |
| --- | --- | --- | --- | --- | --- |
| 1 | `reveal` | 132 | paper | — (opens) | "LaunchFast" · "Launch your SaaS without rebuilding it from scratch." |
| 2 | `board` | 118 | paper | streak wipe ↗ | "Every module ships connected to real providers." |
| 3 | `swap` | 100 | paper | push (depth) | "Change your mind later, without a rewrite." |
| 4 | `frameworks` | 66 | paper | slide → | "Same integrations, your preferred stack." |
| 5 | `launch` | 60 | **ink** | flick ↗ | "Deploy where your users are." |
| 6 | `price` | 76 | ink | flick ↗ | "$49 once." · "Lifetime updates. No subscription." |
| 7 | `rating` | 92 | ink | slide ↑ | five amber stars · "110 developers ship on it in production" |
| 8 | `outro` | 92 | ink | streak wipe ↗ (dragging) | "LaunchFast" |

---

### 1 · reveal — the mark builds itself

One clock, no cut. The dotted ring is there from frame 0; a solid arc draws
around it. At f12 the rocket arrives inside — black glyph, no disc — with the
one piece of real overshoot in the film. It **levitates along its own 45° axis**
(a rocket drawn at 45° that bobs vertically is a rocket drawn at 45°) while
exhaust streams down-left from its actual nozzle, projected out of the mark's
own 256-box.

**The exhaust is the mark's own three streaks and nothing else** — no particle
system, no spawned copies. The logo already contains exactly three exhaust
shapes, so the engine firing is those three sliding out along the 45° axis and
back, each on its own period (8 / 10.5 / 13 frames — non-harmonic, so they never
re-sync into a pulse). `LaunchFastMark`'s `streaks` prop already does exactly
that travel; the reveal just feeds it a sine instead of an arrival curve.

The arc keeps closing *underneath the flight* — that is why it uses
`bezier(.24,.62,.34,1)` rather than the house exponential: a ring that is 80 %
closed in its first fifth has nothing left to do while the rocket flies.

The moment it closes (f66) it **floods to the solid black disc in nine frames**,
and the white glyph is revealed exactly where the disc has arrived — the black
rocket underneath is masked by a `radial-gradient` at the flood's own radius, so
no pixel is ever half of each. Across the same frames the sine on the streaks is
blended out to a flat 1, so the exhaust does not stop dead — **it lands, in the
positions the logo puts it.** There is nothing to hand over at the end: the
firing and the finished mark are the same three shapes at different values of
one parameter.

Then the mark shrinks and the word's box grows from zero beside it. The gap
lives *inside* the clipped box as padding, not on the flex row — a `gap` on a
row whose last child is zero-wide is still sixty pixels of layout, which is what
made an earlier version of this lockup sit thirty pixels left of the ring it
grew out of.

### 2 · board — the mechanism

Six dotted sockets — `Auth`, `Database`, `Payments`, `Storage`, `Email`,
`Analytics` — carried in by the wipe as static structure, then filled by real
provider marks arriving **along the launch axis** on a compressing stagger. The
board stays black and white; the occupants are the palette.

### 3 · swap — the other half of the rhyme

Same socket, same five dependents, same wires, drawn at the same proportions.
The occupant cycles Postgres → MongoDB → Redis → SQLite → Supabase, **in depth**:
the outgoing mark is dealt forward past the viewer while the next rises out of
blur behind it. A sideways eject would say "that left and a different thing
arrived from elsewhere" — two places. Depth says "one socket, changing occupant",
which is the product claim exactly.

A short bar runs each dotted wire from the socket out to its card, over and over
on five non-harmonic periods, and the card answers with border contrast alone —
the board is visibly live while its occupant is being replaced.

**Nothing else on screen moves. Not by a pixel.** The stillness is the argument,
and it works because `teardown` established the wires two beats earlier — see
the note at the top about why that beat is gone, and what the stillness now
leans on instead: the wires are drawn intact and never move, so the only event
in the shot is the occupant.

### 4 · frameworks — one kit, the same everything else

A dotted marquee travels across Astro / Next.js / SvelteKit with three frames of
counter-move before each commit. The strip of nine module names underneath does
not change as it goes.

### 5 · launch — the rotation

The axis turns. Deploy targets — Vercel, Cloudflare Workers, Netlify, Fly, Node,
Amplify — fly up-right on white chips with exhaust tails, already mid-flight when
the boundary hands the frame over. **The film's only change of ground happens
here**, carried on a front rather than cross-faded.

And it **leaves the way it came**: the chips fly on up the axis and off frame
while the price arrives from below left on the same vector. A shot full of
objects visibly in flight cannot stop and dissolve.

### 6 · price — the number, alone

`$49` at 196 px, and `once` trailing it by six frames on a looser spring —
follow-through, and also the reading order: the figure, then the qualifier that
makes the figure mean something. Under a dotted rule drawn out from the centre:
*"Lifetime updates. No subscription."*

It used to be one line inside a crowded close. A one-time price in a category
that is entirely subscriptions is the strongest number in the pitch, and it was
being read past.

### 7 · rating — thrown in

The five stars are **tossed**: each flies a shallow arc up from the lower left,
spinning, and lands in its slot. One flight parameter drives both axes — x eased
out, the same parameter through a parabola for y — so the hump is the path
rather than a vertical animation timed to match a horizontal one. The spin
settles on its own springier curve *after* the position does; a star that stops
turning the instant it lands was placed, not thrown.

A fade-and-scale has no direction, no weight and no source, so five of them in a
row are five identical nothings. An arc has all three, and on a rating that is
the difference between a score being **given** and a graphic being displayed.

Under them, `110 developers ship on it in production`, counted up on the
exponential curve. The amber is `--color-amber-500` — the single chromatic class
on launchfa.st's whole homepage, on the star rating there too, spent once here.

### 8 · outro — the lockup, and nothing else

The mark and the wordmark, held. **No exit animation**: an earlier version flew
the mark off the top right while everything cleared underneath, which read as a
glitch in the final second. The last frame of a film is a frame someone
screenshots — land the mark and hold it.

No domain either. A URL under a wordmark is a fourth thing to read at the moment
there is nothing left to say.

The scene is brought in by the opening streak wipe, and the front **drags it**:
the lockup climbs the launch axis from below left, 560 px over 34 frames,
lagging the front so it reads as being pulled rather than painted on. A plain
wipe uncovered it where it already sat, which is why it appeared out of nowhere
— a front with nothing behind it is a curtain, not a move.

---

## Assets

Provider marks are vendored from launchfa.st's own `/logos/` into
`public/logos/` and keep their colours. `.ico`-only marks (Creem, Postmark,
Cloudflare Pages) and Lemon Squeezy — which the site renders as text — are
omitted rather than embedded as mush.

## Files

```
src/theme.ts          the register + the axis
src/motion.ts         the motion grammar (see MOTION.md)
src/cut.tsx           the six boundary mechanisms + the ground
src/film.tsx          the sequencer
src/logo.tsx          the traced mark
src/providers.ts      the vendored logo registry
src/stage.tsx         plate, lattice, chrome, Words, Depth
src/Main.tsx          BEATS — the edit decision list
src/scenes/*.tsx      one file per beat
```
