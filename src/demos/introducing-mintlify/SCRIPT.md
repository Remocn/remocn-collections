# Introducing Mintlify

1920×1080, 30fps, 1190 frames — 39.7s. One ground, one field, five beats, zero cuts.

## THE FIND

mintlify.com's hero is not an image, a video, or a Lottie. It is a `<canvas>`
running a component their bundle calls `RibbonCanvas`, and taking it apart turns
up something that decided the entire film:

```js
generateLinePoints(lineIndex, time, settings) -> {x, y}[]
```

Their hero has **no state**. No stepped particle array, no accumulated velocity,
no `Math.random()` — the randomness is a seeded integer hash of the line index.
Every point of every line at every instant is a pure function of (which line, how
far along it, what time it is) and a settings object.

Which is exactly the shape Remotion needs. `t = frame / fps` and the field is
correct on any frame, in any order, on any machine. `ribbon.ts` is that function
ported operator-for-operator — the two-harmonic sum, the `twist` cross-term, the
`bulge` envelope, the comet particles with their transparent tails, the
deliberately lossy `% 1e5 / 1e5` hash — with their shipped `DEFAULT_SETTINGS`
unchanged.

And once the hero is a function, one of its arguments is the film:

```
amplitude: 163  ->  0
```

At 163 it is the brand's ambient field. At 0 it is twenty-four straight, evenly
spaced horizontal rules — which is to say, the lines of a documentation page.

**The background texture and the product surface are the same object at two
values of one number.** The film never cuts from "brand" to "product". It lowers
a number until the brand *is* the page, and raises it until the page is the brand
again.

## The second cut

The first pass had seven beats and was rejected, correctly, for being a
slideshow. Worth writing down *why*, because nothing in it slid:

- **The typography was slide typography.** Eyebrow over headline over subtitle,
  three levels of text stacked in the middle of the frame, three times running.
  A scene whose content is a caption is a slide whatever the background does.
  Removing the panel but keeping the panel's type hierarchy changed nothing.
- **Two beats said nothing.** A documentation page that just sat there was a
  screenshot, and a screenshot of anybody's docs looks like anybody's docs. Six
  empty bordered rectangles with feature names in them was a bulleted list drawn
  in CSS — which is what a list of feature names is, however it is animated.
- **Strays.** A lone mono line floating on a near-empty frame, a third text level
  under the lockup. Both were captions with nothing to caption.

So: five beats instead of seven, **one text level per beat**, and a middle that
is a *demonstration* rather than a mockup.

## The third cut

The second pass over-corrected in two places, both by under-serving rather than
over-stating:

- **Their cards are not empty.** Each one runs a Rive animation
  (`/new/rives/features/*.riv`), and those animations *are* the product: an
  "Ask AI anything…" field with the ribbons flowing through it, knowledge
  checking itself off, provider marks being fed by the field, a document with
  agent cursors on it. Drawing the card chrome and none of its content was the
  original error — but replacing the cards with a page of prose was a different
  way of still not showing the product. The features beat now plays those
  interactions at full size, one at a time.
- **Three figures side by side is not three captions.** It is one claim with
  three axes — reach, agents, reliability — and showing only one of them threw
  the claim away rather than tightening it. The proof block is back in their own
  three-column layout, hairline dividers and all.

## The fourth pass — pace

The third cut was correct and slow. Two causes, both structural rather than a
matter of taste:

**Every opacity in the film was a linear ramp.** `win()` is
`interpolate(frame, [a,b], [0,1])` — which means an element spends *half its
window below 50% opacity*. It is faint for exactly as long as it is legible, and
the eye reads the whole window as "still arriving". `winE()` is the same window
on a quintic ease-out: 80% opaque a third of the way in, so the thing has
**arrived** and the remainder is just the tail. Identical duration, completely
different pace. Every opacity now goes through it; `win` is kept only for
dissolves and the field's own curves.

**The settle was tasteful and funereal.** d30/k320/m1 over 22 frames barely
moves for its first third. It is now d24/k480/m0.85 over 16 — the same shape
with the front sharpened, covering most of its distance in the opening six
frames. Still `overshootClamping`, because Mintlify's own easing token is
`cubic-bezier(.77,0,.175,1)` and nothing in this brand bounces past its edge.

Then every beat was cut: 1336 frames → 1108. Word stagger 2.6 → 1.7 frames,
blur resolving in four frames rather than fifteen, exits 12 → 9, the field's
own reveal 108 → 86, feature shots 120 → 104. Nothing was removed; the holds
were.

## The fifth pass — detail

"Not enough detail, the video is boring." The four interactions were the right
four and they were **schematic**: grey placeholder bars, unlabelled sockets, a
search field with nothing behind it. That is a wireframe, and a wireframe reads
as boring however well it is animated — not because it is too quiet, but because
there is nothing in it to look at twice.

Real interfaces are dense with true, small things. Every one is a place the eye
can land, and a frame with six landing places holds attention that a frame with
one does not. What went in:

| shot | what it gained |
|------|----------------|
| Ask AI | **one panel** — input row, hairline seam, section label, rows — with a real **selection** carrying the `↵` hint, and the query returning their real docs cards |
| Self-updating | each row is a named page with a **staleness timestamp that flips to "just now"** as its tick lands. Without it the row was a green circle next to a grey bar, i.e. a loading state |
| Connect | sockets are **named** (Claude / ChatGPT / MCP) and **wired** — three curves into one knowledge base, a pulse on each at mutually-prime periods. Three logos in a row states an integration; the wires show one |
| Collaborate | a **presence stack** with a live ping, and a **selection band** under the agent that is editing. A cursor over static text is a recording of nothing; a cursor with a selection and two other people in the corner is a session |
| Stats | the digits **roll** on their own `digit-in` keyframe, and their **`stats-scroll` ticker** runs the five real agent-metric labels underneath |

Retrieval is not generation: naming which of their pages answers the query
invents nothing, where printing a generated answer would have invented product
copy. That distinction is why the Ask-AI shot could finally be finished.

**And then it had to be rebuilt.** The first attempt put a fully-rounded 52px
pill above three separate radius-12 cards, which is not one interface — it is
three objects that happen to be stacked. Two radii in one component is the tell;
the detached cards are the disease. Search results are not siblings of the
input, they are CONTENTS of the same surface, which is why every command palette
ever built is a single panel with a divider in it. It is now one surface at the
film's own radius 16, with the selected row at 10 inside it — concentric, not
clashing. The right-hand "docs" tag on every row is gone (it said nothing three
times) and what replaced it is what a palette actually needs and this shot never
had: a selection that steps down the list once. A list you can move through is an
interface; a list you cannot is a screenshot. The ten frames between submit and
first result carry a 2px sweep on the seam, because a surface that shows nothing
while it works reads as broken.

Two things the field gained at the same time:

- **A SECOND LAYER**, tilted 5.5°. One canvas was the honest port and it was
  also flat — twenty-four strokes all at the same distance for thirty-nine
  seconds. The back layer is the same function at a different seed, wider and at
  a third of the contrast. The tilt does the work: two parallel line fields at
  the same angle moiré; five degrees apart they cross, and crossings are what
  the eye reads as space. `rotate` is a parameter Mintlify ships and leaves at 0.
- **TWO PARTICLES PER RIBBON** once the product is on screen. Their shipped
  value is 1, right for a hero that must not compete with a headline and wrong
  for a film whose claim is traffic volume — at 1 there are four dots in frame,
  which reads as "occasional" rather than "two billion".

## The verb

One verb: **RESOLVE**. `world.ts` owns the amplitude as a single continuous curve
across all 1190 frames, so no act can introduce a discontinuity even by accident
— the acts only put ink over whatever the field is doing.

## The beats

No two the same length. Absolute frames.

| # | beat | frames | len | what happens |
|---|------|--------|-----|--------------|
| 1 | **IGNITE** | 0–172 | 172 | field draws itself on; one headline |
| 2 | **CYCLE** | 172–308 | 136 | one sentence, one rotating word |
| 3 | **FEATURES** | 308–874 | 566 | **the morph**, then four interactions |
| 4 | **STATS** | 874–1022 | 148 | their proof block + their live ticker |
| 5 | **LOCKUP** | 1022–1190 | 168 | field is back to frame 0; the mark draws |

The last frame and the first frame are the same field at the same settings. The
cut is a closed loop; the only thing that happened is that a number went to zero
and came back.

### 1 — IGNITE

Blank warm paper. The brand's own hero writes itself onto it — `drawRibbonFrame`'s
reveal parameter runs 0→1, each of the twenty-four ribbons drawing from its left
end on a seeded clock so they finish at twenty-four different times.

**One line of type.** No eyebrow, no subhead.

> The knowledge infrastructure agents build on

remocn `short-slide-right`. It arrives at 86, while the last ribbons are still
drawing — waiting for the field to finish would make it a second event.

### 2 — CYCLE

The one thing their hero actually animates, given its own beat instead of being
stacked under the headline as a subtitle.

> Self-updating documentation for **startups** → **enterprises** → **agents**

remocn `per-word-crossfade`, in a slot sized to "enterprises" — the longest
token — with its contents **left-aligned** via `.mint-slot`. The components pin
both phrases with `justify-content: center`, which is right for a title card and
wrong inside a sentence: a short word centred in a slot sized for a long one
opens a visible hole between it and the word before it. Fixing the left edge
means the sentence grows rightward and the only thing that changes on a swap is
the word.

The lead is ink, not grey. It is the sentence, not a caption for the word.

### 3 — THE CHAIN — one object, followed end to end

Frames 314–382: amplitude 163→0.78 of the way flat, with no copy on screen.

Then **one rectangle**, from frame 384 to 874, that never stops being the same
rectangle:

```
chip 84x84  ->  panel 860x96  ->  panel 860x356  ->  doc 940x500 (tilted)
            ->  button 272x64  ->  chip 84x84
```

| it is | and it does |
|-------|-------------|
| **a chip** | carrying the mint sparkle, it walks to the end of a line and PRESENTS it |
| | then sweeps back through the line — the words it passes are wiped, and the next phrase appears behind it |
| **the panel** | it grows into the Ask AI field; the query types and fires; the box opens downward to hold the results |
| **the document** | the selected result grows into the page it names — the doc tilts into perspective, agents work in it, a line updates itself |
| **the button** | the doc rotates and shrinks into "Ask assistant", which lands icon-first and then widens into its label |
| **a chip again** | back where it started |

Copy presented by the chip, verbatim and one block on their site:

> One platform for your entire knowledge stack. → Agents that keep work moving 24/7.

**Why this replaced four shots.** The previous cut had the right four
interactions and each one faded up and faded out. Four dissolves is four cuts
wearing soft edges. The reference film Mintlify cut for their assistant widget
never appears to cut, and the reason is not its transitions — it is that there
is only ever one thing on screen to look at, and it keeps becoming the next
thing. You track the object; you never notice the scene change, because the
scene does not change, the protagonist does.

**How it is built.** There is exactly one morphing surface whose geometry — x,
y, width, height, radius, 3D rotation — is interpolated between named states.
Nothing is ever mounted beside it as a replacement; its CONTENTS crossfade
inside it while the box itself travels. `boxAt(frame)` is written as a chain of
overriding lerps rather than a switch on the current station, so the value at
frame n+1 is a continuous function of frame n. A switch would let two states
disagree for one frame, and one frame of disagreement on a 940px rectangle is a
cut.

The tilt is real perspective on that same element — `perspective(1400px)` with
`rotateX/rotateY` — so the morph into and out of it is one continuous transform.
`transformStyle` is deliberately `flat`: with `preserve-3d` the children get
their own places in the 3D space and the tab bar renders on a different plane
from the panel it belongs to, which visibly tears the document apart.

Everything the four old shots carried now lives inside the document, because a
page with agents in it is where all of it actually happens — the tabs are the
systems it is wired to, one line updates itself while you watch, and the cursors
are the agents. Not four claims in sequence: one place, doing them.

### 4 — STATS

Their enterprise proof block, in their layout: three columns split by hairlines,
a small line icon above each figure, the unit underneath. The dividers draw
downward, the figures settle without travelling, and the field stays at 0.7 flat
underneath — letting it swing back to full amplitude here put a wave through the
middle of the numbers.

> **300M** visitors in the past year · **2B** agents in the past year ·
> **99.99%** uptime across all services

`+` suffixes dropped from their copy — "300M+" reads as a placeholder in motion.

### 5 — LOCKUP

The amplitude opens back out under this beat, ending where it started. The mark draws itself in the order its
three shapes actually spiral — outer leaf, inner counter-form, tail — stroke
first, fill flooding in behind. The wordmark unmasks left to right from a clip
rect rather than sliding; in a film whose premise is that nothing travels, the
logo cannot travel either. The wordmark's box opens from zero width so flexbox
re-centres the pair for free.

> The knowledge platform built for agents — remocn `line-by-line-slide`, sized
> so its automatic exit lands past the last frame.

**Two levels, not three.** The domain line under it was a caption and is gone.

## Everything on screen is real

- **Copy** — verbatim from mintlify.com. Nothing invented; the live figure in
  their hero badge is omitted rather than guessed at.
- **Colour** — their compiled custom properties. `--color-brand` `#0c8c5e`,
  `--color-speedy-mint` `#18e299`, the `--color-gradient-green-1..6` ramp, paper
  `#fefdfb`, ink `#121715`.
- **The particles stay purple, amber, blue and pink.** They are the only
  chromatic values in Mintlify's entire system, spent on the dots travelling a
  green field — the traffic is not Mintlify, the traffic is everybody else. That
  is the product claim encoded in four hex values, so the film does not recolour
  them.
- **Type** — Inter (Google, as their Next build loads it) and **PaperMono**,
  their own tabular mono, inlined from the woff2 they serve.
- **The mark** — their `d` strings, not traced from a screenshot.

## Constraints honoured

- **No slide transitions.** There are none. Nothing enters from off frame; text
  travels at most 34px on X and only to settle.
- **No visible whole-scene movement.** No panel, plate, or stage ever changes
  position. The one camera move is a single monotonic 5% scale across the whole
  1190 frames — it never starts or stops on a beat.
- **No subtitles.** One text level per beat. Every act was re-checked for a
  smaller line sitting under a bigger one; there are none.
- **No green glow, no grid background.** There is no glow, halo, or blur-behind
  anywhere, and the only background is their ribbon field.
- **Morph.** Wave ⇄ structure, and the ribbons run through every surface the
  interactions are built on.

## Motion doctrine

- Text travels on X or it does not travel — browsers snap glyph baselines to
  whole device pixels while keeping horizontal advances sub-pixel.
- One `translateX` on the whole run; the stagger lives purely in per-word
  opacity.
- Opacity and transform never share a curve or a length.
- Stagger compresses on `pow(i, 0.8)`.
- Exits run ~0.45× their entrance and accelerate where the entrance settled.
- No overshoot on anything with an edge — their easing token is
  `cubic-bezier(.77,0,.175,1)`; nothing in this brand bounces.
- Every amplitude change is `sinInOut` — zero velocity at both ends, because the
  field is continuous and so must its derivative be.
- Sequential beats never overlap. Two headlines on screen at once is the failure
  the whole cut exists to avoid.

## Files

| file | what it is |
|------|-----------|
| `ribbon.ts` | their `RibbonCanvas` maths, ported. The find. |
| `ribbon-field.tsx` | the single canvas, mounted once for the whole film |
| `world.ts` | the beat map and the field's state as one function of frame |
| `theme.ts` | their compiled custom properties |
| `motion.ts` | the verbs |
| `type.tsx` | world-native type primitives (`Run`, `Words`, `DrawRule`) |
| `logo.tsx` | their eleven `d` strings; mark draws, wordmark unmasks |
| `fonts.ts` / `fonts.data.ts` | Inter via Google, PaperMono inlined |
| `acts/hero.tsx` | one headline |
| `acts/cycle.tsx` | one sentence, one rotating word |
| `acts/features.tsx` | the morph, and the four card interactions |
| `acts/stats.tsx` | their three-column proof block |
| `acts/lockup.tsx` | the mark |
