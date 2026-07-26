---
title: Introducing Claude Opus 5
source: https://www.anthropic.com/news/claude-opus-5 (Jul 24, 2026)
arc: Feature-Benefit Cascade (BAB-flavoured open — the tradeoff you used to make → the model that removes it)
message: Frontier intelligence you can afford to run every day — and that checks its own work.
aspect: 16:9 · 1280×720 @ 30fps
length: 1647 frames · ~54.9s (1641 dwell frames + 6 settle gap frames), incl. an eat-exit and a post-credits sting
music: confident restrained launch underscore
---

## Product truth

- **Audience** — engineers and knowledge workers who already run Claude daily, plus the teams paying the bill.
- **Pain / desire** — frontier-grade intelligence has meant frontier-grade cost per task; you downgrade the model to afford the volume.
- **Promise** — Opus 5 comes close to Fable 5's frontier intelligence at half the price, and it verifies its own work.
- **Product role** — the new default on Claude Max, the strongest model on Claude Pro, `claude-opus-5` on the API.
- **Proof** — Frontier-Bench v0.1 (state of the art, >2× Opus 4.8 at lower cost/task), CursorBench 3.2 (within 0.5% of Fable 5's peak at half the cost), ARC-AGI 3 (3× the next-best model), Zapier AutomationBench (~1.5× the pass rate at the same cost), OSWorld 2.0 (past Fable 5's best at just over a third of the cost); the FreeCAD computer-vision story; Framer's browser self-check; Citadel's +9pp / ⅓ fewer turns / 60% less time; the automated behavioural audit (2.3, lowest of recent models).
- **CTA** — available today on every platform, $5 / $25 per million tokens, `claude-opus-5` on the Claude API.

## Video direction

**Palette — Claude's own, nothing invented.** Lifted from claude.com's live stylesheet:
`--color-gray-050 #faf9f5` (ivory), `--color-gray-150 #f0eee6` (paper), `--color-oat #e3dacc`,
`--color-gray-950 #141413` / `--color-gray-850 #1f1e1d` (dark stages), `--color-gray-550 #73726c`
(muted ink), `--color-clay #d97757` (the ONE accent — the Claude spark, the payoff word, the
winning bar), `--color-clay-dark #c46849`, `--color-olive #788c5d` (verified/pass only),
`--color-error #bf4d43` (the losing side of a comparison only). No other chroma anywhere.

**Type — Claude's own faces.** `AnthropicSerif` for every spoken headline (display-2 64 / headline-1
52 / headline-3 36, line-height 1.1–1.2), `AnthropicSans` for body and data labels (body-1 20 /
body-3 15, line-height 1.6), `AnthropicMono` for numbers, model ids and the agent transcript.
Sizes are the site's own tokens. Default tracking, sentence case — **never** letter-spacing,
never uppercase.

**Motion grammar.** Two properties of one element never share a curve or a length: opacity rides a
short `Easing.out(Easing.quad)` ramp, transform rides the long exponential `bezier(0.16, 1, 0.3, 1)`
or a damped `Easing.spring()` settle roughly 3× its length. Entrances are fast with a soft arrival;
exits are shorter and flat. Stagger is compressing — `pow(i, 0.8) × base` — with a deterministic
1–2 frame jitter from `random("seed-i")`, never `i × k`. Children follow through: an icon inside a
row lands 2–3 frames after the row on a looser damping. Elements already on screen anticipate — 2–3
frames counter-move before they travel.

**The camera is its own layer.** Every scene runs a slow scale under the content (1 → 1.02–1.035
across the scene) split across three depths — backdrop, midground, foreground — so a still frame
still breathes. Held beats keep only the camera.

**Reveal model.** Nothing is dumped at t=0; each piece lands when the narration names it, weighted
into the back half of every shot. **Held frames** (camera only, no element motion): Frame 2 (the
lockup), Frame 9 (alignment), Frame 11 (outro — held from ~1.8s once the lockup lands) — placed either side of the densest beats.

**Rhythm.** Scene lengths vary rather than sitting on a grid — 105 / 120 / 110 / 140 / 190 / 185 /
130 / 140 / 105 / 140 / 180 / 96 — so the information never arrives at a constant rate; the two longest
(the board and the mechanism) sit back to back at the centre of the film and every beat after them
gets shorter as the cut closes.

**Transition grammar — one continuous canvas, no slideshow.** Every boundary is a repo transition,
sequenced by `transition-rail` so scenes never overlap and the stage colour is continuous:
- `slide` (slide-swap, axis x) — A is shoved **left** and gone, B springs in from the **right**.
- `rise` (slide-swap, axis y) — A is shoved **up**, B springs in from the **bottom**.
- `settle` (spring-settle) — A shrinks and fades as one group, one empty gap frame, B's items land
  from above-1 scale on a stiff spring, staggered.

**Which grammar goes where is decided by TONE, not by variety.** A slide/rise hands the stage over
while the content is travelling, so the rail crossfades the stage colour across the slide window —
which is beautiful between two scenes in the same tonal world and muddy when a paper stage dissolves
into a near-black one (six frames of flat mid-grey with the incoming content washed out). So every
big tonal jump takes `settle`, whose colour change happens inside the empty gap frame and lands in
four: paper→black (F2), black→ivory (F3), paper→char (F6), char→oat (F8), ivory→black (F10). The
lateral grammars ride the pairs that already share a tone: `slide` on ivory→ivory (F4),
ivory→paper (F5) and black→black (F11), `rise` on char→char (F7) and oat→ivory (F9).

**No scene arrives blank.** A slide/rise gives the incoming scene a bare stage, so a scene whose
first reveal starts at local 0 rides in as an empty card — the exact slideshow feel this cut exists
to avoid. Every slide/rise scene pre-rolls its internal clock (`lead`, 12–20 frames) so its opening
element is already on screen and moving as it arrives; the remaining reveals still land on their
spoken cues. Settle scenes need no lead — the settle grammar scales their items in.

**Continuity binding.** One vignette sits ABOVE the rail for the whole film, and from Frame 3 onward
a small clay spark holds bottom-left — it never slides, so the cuts read as camera moves inside one
film rather than slide changes. It clears again before the outro so the closing lockup owns the frame.

**Negative list.** No letter-spacing, no uppercase, no badges, no eyebrows, no pulsing, no
installation pills. No swirl or ripple transitions. No slideshow (front-load then freeze), no
screensaver (independently floating elements), no lazy breathing, no bounce/overshoot as a default.

---

## Frame 1 — The tradeoff

- scene: two claims land alone on warm paper, then collapse under the line that names the choice
- voiceover: "Frontier intelligence. Or a price you can run every day. Until today, you picked one."
- duration: 3.5s (105f)
- transition_in: cut (opening)
- status: built
- src: index.tsx → `HookScene`
- type: hook
- persuasion: Negative contrast
- beat: tension
- blueprint: kinetic-type-beats (Reproduce)
- focal: typography
- roles: paper stage = background · both claims = foreground
- sfx: soft impact ×2, low riser

Scene 1 (0.0–1.0s): paper stage `#f0eee6`; "Frontier intelligence." alone dead-centre in serif display-2 — Centered, ~45% of frame. Per-word staggered reveal on the exponential curve, opacity on its own short quad ramp. Camera scale starts.
Scene 2 (1.0–2.1s): the first line anticipates 3 frames downward, then travels up as "Or a price you can run every day." lands beneath it — the second line is the swap, the tradeoff is now visible as two lines.
Scene 3 (2.1–3.5s): both claims dim to muted ink and shrink toward the top third; "Until today, you picked one." lands below in sans body-1 — the back-half reveal. Holds.

narrativeRole: names the tradeoff the viewer already lives with, before any product exists.
keyMessage: you have been choosing between intelligence and cost.

## Frame 2 — Claude Opus 5

- scene: the Claude spark assembles on black and the model name lands under it
- voiceover: "Claude Opus 5."
- duration: 4.0s (120f)
- transition_in: settle
- status: built
- src: index.tsx → `LockupScene`
- type: product_intro
- persuasion: Status seeking
- beat: intrigue → confidence
- blueprint: logo-assemble-lockup (Adapt)
- focal: the real Claude spark (claude.com `data-cds="Spark"`, viewBox 0 0 100 100)
- roles: spark = cutout (clay) · name = foreground · black stage = background
- sfx: low sub impact

Adapt: keep the "mark assembles, wordmark completes the lockup" signature; the assembling system is the spark's own 12 rays growing out of the centre rather than an abstract particle field, so nothing is invented.
Scene 1 (0.0–1.4s): black `#141413`; the spark scales in from 0.86 with a 3-frame anticipation dip, its clay fill blooming from the centre outward — Centered, ~30% of frame, 3 depth layers (radial clay glow, spark, name plate).
Scene 2 (1.4–2.4s): "Claude Opus 5" lands beneath in serif display-2, "Opus 5" arriving one beat after "Claude" (follow-through, looser damping).
Scene 3 (2.4–4.0s): **held** — camera only. The lockup reads dead still against the prior motion.

narrativeRole: names the product at the exact moment the tension peaks.
keyMessage: the thing that removes the tradeoff has a name.

## Frame 3 — Half the price

- scene: the thesis line, with the payoff phrase in clay
- voiceover: "It comes close to Fable 5's frontier intelligence — at half the price."
- duration: 3.7s (110f)
- transition_in: settle
- status: built
- src: index.tsx → `ClaimScene`
- type: benefit_highlight
- persuasion: Feature-to-benefit translation
- beat: relief
- blueprint: titlecard-reveal (Reproduce)
- focal: typography
- roles: ivory stage = background · claim = foreground · availability line = supporting
- sfx: soft riser

Scene 1 (0.0–1.3s): ivory `#faf9f5`; "It comes close to the frontier intelligence of Claude Fable 5" lands in serif headline-1 across two lines — Centered, ~55% of frame.
Scene 2 (1.3–2.4s): "at half the price." lands on its own line, "half the price" in clay — the one accent, on its spoken cue.
Scene 3 (2.4–3.7s): a hairline rules under the claim and "The new default on Claude Max. The strongest model on Claude Pro." lands in sans body-3, muted. Holds.

narrativeRole: the promise, stated once, plainly.
keyMessage: near-frontier intelligence for half the money.

## Frame 4 — Frontier-Bench

- scene: two bars grow — Opus 4.8, then Opus 5 more than doubling it while its cost falls
- voiceover: "On Frontier-Bench, Opus 5 is the new state of the art — more than double Opus 4.8, at a lower cost per task."
- duration: 4.7s (140f)
- transition_in: slide (slide-swap x — A shoved LEFT, B springs in from the RIGHT)
- status: built
- src: index.tsx → `FrontierBenchScene`
- type: feature_showcase
- persuasion: Statistical proof
- beat: skepticism → conviction
- blueprint: dataviz-countup (Adapt)
- focal: the bar pair
- roles: bars = foreground · benchmark label = supporting · ivory stage = background
- sfx: two soft ticks, one impact on the clay bar

Adapt: keep the count-up signature; two paired bars instead of a ring, because the claim is a ratio, and a falling cost marker rides the same shot so "more, for less" is one image.
Scene 1 (0.0–1.2s): ivory; the plot floor rules in and "Frontier-Bench v0.1" sits under it in mono — asymmetric 60/40, bars left, claim right.
Scene 2 (1.2–2.4s): the Opus 4.8 bar grows in muted grey, its value counting up beside it.
Scene 3 (2.4–3.5s): the Opus 5 bar grows past it in clay to more than double the height, its number counting up faster and further — the count-up lands on the spoken "double".
Scene 4 (3.5–4.7s): "at a lower cost per task" lands right, with the cost marker stepping DOWN as the score bar stays tall. Holds.

narrativeRole: first hard evidence for the promise.
keyMessage: double the result, less money.

## Frame 5 — The board

- scene: four benchmark rows land one per spoken cue, each with its own ratio
- voiceover: "CursorBench — within half a percent of Fable 5, at half the cost. ARC-AGI 3 — three times the next-best model. Zapier's AutomationBench — one and a half times the pass rate. OSWorld — past Fable 5's best at a third of the cost."
- duration: 6.3s (190f)
- transition_in: slide (slide-swap x)
- status: built
- src: index.tsx → `BoardScene`
- type: feature_showcase
- persuasion: Value stacking
- beat: conviction → power
- blueprint: grid-card-assemble (Adapt)
- focal: the row stack
- roles: rows = foreground · paper stage = background · rule lines = supporting
- sfx: four soft ticks

Adapt: keep the "self-assembling enumeration" signature; a ruled row stack rather than a tile grid, because every item is a benchmark **name → ratio** pair and a table reads that faster than cards.
Scene 1 (0.0–1.4s): paper `#f0eee6`; row 1 — CursorBench 3.2 · "within 0.5% of Fable 5 — at half the cost" — slides in from the right on the exponential curve, its ratio following through 3 frames behind the label. Full-width strip, ~70% of frame.
Scene 2 (1.4–2.9s): row 2 — ARC-AGI 3 · "3× the next-best model", its "3×" counting up in clay.
Scene 3 (2.9–4.4s): row 3 — Zapier AutomationBench · "1.5× the pass rate, same cost".
Scene 4 (4.4–6.3s): row 4 — OSWorld 2.0 · "past Fable 5's best, at a third of the cost", then the whole stack holds still. Compressing stagger across all four; the last row gets the longest read.

narrativeRole: turns one benchmark into a sweep.
keyMessage: it wins on the whole board, and it wins on cost.

## Frame 6 — It checks its own work

- scene: an agent transcript writes itself through the FreeCAD task and lands the receipt
- voiceover: "Given a drawing it couldn't see, Opus 5 wrote its own computer-vision pipeline, pulled the geometry out of raw pixels, and rebuilt the part. No other model solved it in five attempts."
- duration: 6.2s (185f)
- transition_in: settle
- status: built
- src: index.tsx → `MechanismScene`
- type: feature_showcase
- persuasion: Show-don't-tell proof
- beat: awe
- blueprint: agent-progress-theater (Reproduce)
- focal: the transcript
- roles: transcript = foreground · dark stage = background · receipt line = supporting
- sfx: keystroke bed, soft check ticks, one low impact on the receipt

Scene 1 (0.0–1.3s): dark `#1f1e1d`; the ask types in mono at the top — "Rebuild this part in FreeCAD." with the constraint beneath it, muted: "no direct view of the drawing". Rule-of-thirds, transcript left-weighted, 3 depth layers.
Scene 2 (1.3–2.6s): step 1 lands — "wrote its own computer-vision pipeline" — the row's check mark following through behind the text.
Scene 3 (2.6–3.7s): step 2 — "pulled the geometry from raw pixels".
Scene 4 (3.7–4.7s): step 3 — "reconstructed the full machine part", checking off in olive.
Scene 5 (4.7–6.2s): the receipt lands beneath in serif — "No competing model solved it in five attempts." Holds.

narrativeRole: explains WHY it wins — it verifies instead of guessing.
keyMessage: it does the work a careful engineer would do.

## Frame 7 — The way a developer would

- scene: Framer's line, set as a quote card
- voiceover: "It checks its own work the way a real frontend developer would — and fixes what it finds before handing it back."
- duration: 4.3s (130f)
- transition_in: rise (slide-swap y — A shoved UP, B springs in from the BOTTOM)
- status: built
- src: index.tsx → `QuoteScene`
- type: social_proof
- persuasion: Authority by association
- beat: trust
- blueprint: titlecard-reveal (Adapt)
- focal: the quote
- roles: quote = foreground · attribution = supporting · dark stage = background
- sfx: none

Adapt: keep the "near-still card, one slide-up, then hold" signature; the card is a hanging quote with a clay rule rather than a two-line value title, because the words are someone else's.
Scene 1 (0.0–1.6s): dark `#1f1e1d`; a short clay rule draws in, then the quote's first clause lands in serif headline-3 — asymmetric 70/30, quote left.
Scene 2 (1.6–2.9s): the second clause lands — "caught an off-screen checkout button, and fixed it before handing the work back."
Scene 3 (2.9–4.3s): "AJ Orbach · Framer" lands in sans body-3, muted, and the card holds dead still.

narrativeRole: an outside voice confirms the mechanism just shown.
keyMessage: someone shipping real software already relies on this.

## Frame 8 — Cheaper to run

- scene: three efficiency numbers count up on oat
- voiceover: "Nine points more accurate. A third fewer turns. Sixty percent less time."
- duration: 4.7s (140f)
- transition_in: settle
- status: built
- src: index.tsx → `EfficiencyScene`
- type: benefit_highlight
- persuasion: Statistical proof
- beat: control
- blueprint: dataviz-countup (Reproduce)
- focal: the three counters
- roles: counters = foreground · attribution = supporting · oat stage = background
- sfx: three soft ticks

Scene 1 (0.0–1.3s): oat `#e3dacc`; counter 1 — "9 points" — counts up in mono display size with its label "more accurate" beneath. Triptych, three panels, ~60% of frame.
Scene 2 (1.3–2.4s): counter 2 — "⅓ fewer" turns and tool calls.
Scene 3 (2.4–3.5s): counter 3 — "60% less" time, counting up in clay — the biggest number lands last.
Scene 4 (3.5–4.7s): "Citadel, on their hardest financial-modelling tasks" lands muted beneath, and "26% fewer tokens at max reasoning — LexisNexis" rules in under it. Holds.

narrativeRole: translates the benchmark wins into the bill and the clock.
keyMessage: better answers, less compute.

## Frame 9 — The most aligned model

- scene: one claim, one number, held
- voiceover: "And it's the most aligned model we've tested."
- duration: 3.5s (105f)
- transition_in: rise (slide-swap y)
- status: built
- src: index.tsx → `AlignmentScene`
- type: social_proof
- persuasion: Risk reversal
- beat: peace of mind
- blueprint: titlecard-reveal (Reproduce)
- focal: typography
- roles: claim = foreground · score = supporting · ivory stage = background
- sfx: soft settle

Scene 1 (0.0–1.4s): ivory; "The most aligned model to date." lands in serif headline-1 — Centered, ~45% of frame.
Scene 2 (1.4–2.3s): "2.3 on overall misaligned behaviour — the lowest of any recent model." lands beneath in sans body-1, "2.3" in mono.
Scene 3 (2.3–3.5s): **held** — camera only. The stillness is the point; this beat is the breather before the close.

narrativeRole: removes the last objection before the ask.
keyMessage: the strongest model is also the safest one they've shipped.

## Frame 10 — The price

- scene: the two token prices land, then the model id
- voiceover: "Five dollars in, twenty-five out, per million tokens — the same as Opus 4.8."
- duration: 4.7s (140f)
- transition_in: settle
- status: built
- src: index.tsx → `PriceScene`
- type: cta
- persuasion: Friction reduction
- beat: urgency-to-act
- blueprint: kinetic-type-beats (Adapt)
- focal: the price pair
- roles: prices = foreground · model id = supporting · dark stage = background
- sfx: two ticks, one low impact

Adapt: keep the beat-by-beat snap-in that lands on the identifier; the swapping slot is the price pair (input → output) rather than a single word, because the claim is that both halves are unchanged.
Scene 1 (0.0–1.3s): dark `#141413`; "$5" lands in mono display size with "per million input tokens" beneath — split-screen, two halves.
Scene 2 (1.3–2.3s): "$25" lands in the right half with "per million output tokens".
Scene 3 (2.3–3.3s): "The same as Opus 4.8." lands centred beneath in serif, the two price blocks easing back to make room (anticipation on the shift).
Scene 4 (3.3–4.7s): `claude-opus-5` lands in mono, clay, with "on the Claude API" beside it. Holds.

narrativeRole: makes the promise transactable.
keyMessage: no price increase — just take it.

## Frame 11 — The end card, and the mark that eats it

- scene: the real Claude lockup holds, then the spark spins up and eats the line letter by letter on its way out
- voiceover: "Claude Opus 5."
- duration: 6.0s (180f)
- transition_in: slide (slide-swap x)
- status: built
- src: index.tsx → `OutroScene`
- type: branding
- persuasion: Authority by association
- beat: inevitability → delight
- blueprint: logo-assemble-lockup (Adapt — run backwards, as a lockup DISassemble)
- focal: the real Claude wordmark lockup (claude.com `ClaudeWordmark`, viewBox 0 0 573 125)
- roles: spark = cutout · letterforms = foreground · "By Anthropic" = supporting · dark stage = background
- sfx: one low sub impact on the card, a rising whoosh across the eat

Adapt: the shape is the lockup blueprint's signature move — elements clear the stage and the mark owns the frame — but reversed and made literal: the mark clears them itself. The card carries NO availability claim; the signature takes the line the claim used to hold, and the claim is freed to become the sting (Frame 12).

To make this possible the wordmark is taken apart rather than redrawn: `logo.tsx` splits the shipped `ClaudeWordmark` path at its subpath boundaries into six glyphs (a/d/e each keep their counter), so C-l-a-u-d-e are Anthropic's own letterforms and still animate independently. "Opus 5" stays live type in the same face, positioned at its canvas-kerned offsets, so splitting it costs nothing visually. The mark fills its 125×125 box edge to edge, so a rotated spark reaches 88 units from centre — hence the padded viewport it is drawn into.

Scene 1 (0.0–1.0s): dark `#141413`; the lockup rides in on the slide, clay spark against ivory letters. Centered, ~50% of frame.
Scene 2 (1.0–1.7s): "Opus 5" lands beside it, each glyph on its own slightly looser damping (follow-through inside the lockup).
Scene 3 (1.7–2.9s): the real "By Anthropic" mark fades up directly beneath, and the card **holds** — camera only.
Scene 4 (3.1–3.4s): the spark **anticipates** — a 7-frame counter-move left with the rotation winding backwards, before anything else happens.
Scene 5 (3.4–5.0s): it launches right and **eats the line**. Each glyph's fate is driven by the mark's POSITION, not by a frame, so the bite always lands exactly as it sweeps over — the glyph is dragged into the mark, tumbling and shrinking to nothing at its centre. 11 glyphs in 48 frames; the signature is swallowed too as the mark passes overhead. The mark swells as it feeds and spins at ONE constant rate — 28°/frame, held from the launch to the last blurred frame, no ramp and no whip. It survives that speed because it has no rotational symmetry to alias against: its rays sit 6–48° apart and one is markedly short, so the eye always has a unique feature to track. The mark is drawn into a viewport padded by 52 viewBox units for the same reason the spin exists — a tight box would crop it at 45°.
Scene 6 (5.0–5.8s): it never stops. The eat curve hands off with its slope still high into a continuing acceleration straight off-scene, and it **dissolves into its own speed** — blur and opacity on separate curves over separate lengths, so it smears out rather than simply fading. The stage is empty before the settle boundary takes it.

narrativeRole: closes on the brand, then lets the brand clear its own stage.
keyMessage: Claude Opus 5, from Anthropic.

## Frame 12 — The sting

- scene: black, held long enough to read as an ending, then one line
- voiceover: "Available today."
- duration: 3.2s (96f)
- transition_in: settle (the post-credits convention — the card is taken away, the stage holds empty)
- status: built
- src: index.tsx → `StingScene`
- type: cta
- persuasion: Scarcity/urgency (inverted — the claim is withheld, then given)
- beat: urgency-to-act
- blueprint: titlecard-reveal (Adapt)
- focal: typography
- roles: black stage = background · the line = foreground
- sfx: one soft low tone

Adapt: keep the "near-still card, held" signature; what changes is that the card is preceded by a deliberate empty beat, and the entrance drops the slide-up entirely — a post-credits sting arrives, it does not travel.
The settle boundary IS the convention: the end card shrinks and fades away as one group (6f), the gap holds, and the scene then sits EMPTY for 26 more frames — ~1.1s of black, long enough that the film reads as over.
Scene 1 (0.0–1.1s): black `#141413`, nothing on screen. The camera is off for this frame — the stillness is the whole point.
Scene 2 (1.1–2.1s): "Available today." fades up dead-centre in serif headline-3 against a hair of scale (1.035 → 1) — no travel, no stagger, an entrance unlike any other beat in the film so it reads as an epilogue rather than the next shot.
Scene 3 (2.1–3.2s): **held** — dead still, no camera, no jitter. The film ends on it.

narrativeRole: the ask, delivered after the viewer has already been let go — so it is the last thing they hear.
keyMessage: it is out now.
