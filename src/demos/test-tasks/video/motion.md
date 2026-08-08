# Motion — remocn studio TikTok

450 frames @ 30fps. Sources: `video/script.md`, `video/brand.md`, the
`video-lessons` skill, and the vendored `chrome.tsx` (measured, not assumed).

## The governing idea

**The film has one camera and no cuts.** Scenes 1–9 are consecutive
`Series.Sequence` beats, but the picture is continuous throughout: a single
camera on the absolute frame, holding, then widening, then diving. There is no
transition library in this cut and no `TransitionSeries`.

That is a deliberate departure from the house transition grammar, and it is the
right one here: the film's argument is that the preview is *really running*, and
every authored boundary would be a reminder that a film is being cut. The
lessons file says it directly — *one-take grammar: no transitions at all.* The
only visual event that resembles a boundary is the dive, and the dive is a
camera move, not a boundary.

**Consequence:** all scene-to-scene "transitions" in the table below are camera
states, not devices. Nothing crossfades. Nothing slides. No fade is spent
anywhere in the film, including the outro — the last frame is the first frame,
so a fade out would break the loop.

---

## RESOLVED: the preview stage rect

The brand stage flagged an 18px disagreement. Measured against the actual
`Pane` / `PaneHeader` / `PreviewPane` markup in `video/assets/chrome.tsx`, it
resolves cleanly and the prior brief was **wrong**:

```
available height  = WIN_H − TITLEBAR_H − PANE_HEADER_H   = 628 − 44 − 40 = 544
                    (both headers are box-sizing: border-box, borders included)
PreviewPane wraps the stage in a div with padding: 16 on all four sides
stage height      = 544 − 32                              = 512
stage width       = 512 × (1080 / 1920)                   = 288
available width   = PREVIEW_W − 32 = 402 − 32 = 370       → 288 fits, so the
                                                            stage is HEIGHT-
                                                            constrained
```

**`previewStageRectVertical() = { x: 774, y: 100, width: 288, height: 512 }`**

- `x = RAIL_W + DIVIDER_W + CHAT_W + DIVIDER_W + 16 = 236 + 1 + 520 + 1 + 16`
  The stage box is a block element of fixed width in a stretched padding box,
  so it is **left-aligned inside the pane, not centred.** Do not centre it.
- `y = TITLEBAR_H + PANE_HEADER_H + 16 = 100`
- The window wears a `box-shadow` ring, not a border, so the ring adds nothing
  to the box and shifts no rect.

The prior brief's `544 × 306` forgot the `padding: 16`. Discard it.

**The dive is therefore an exact 3.75×:** `1080 / 288 = 3.75` and
`1920 / 512 = 3.75`. The two agree to the digit because the project is 9:16 and
the stage is height-constrained — there is no residual letterbox to fudge and
no 2px error to chase. This is the single most important number in the film.

---

## The camera

One rig, driven off the **absolute** frame, mounted above everything and never
reset at a scene boundary. It has exactly three parameters: `scale`, and an
origin `(ox, oy)` in window coordinates that the camera centres on.

| beat | frames | scale | origin | note |
| --- | --- | --- | --- | --- |
| hold | 0–200 | 1.900 | chat pane centre (496, 314) | dead still |
| widen | 200–250 | 1.900 → 0.900 | → window centre (580, 314) | ease-in-out |
| land | 250–300 | 0.900 | window centre | **frozen** |
| dive | 300–412 | 0.900 → 3.750 | → stage centre (918, 356) | ease-in-out |
| landed | 412–450 | 3.750 | stage centre | dead still |

- **Hold at 1.9×** puts the 520px chat pane at 988px in a 1080 frame and the
  app's 12px UI type at ~23px. Rail and preview pane run off both edges. This is
  what a screen recording of a desktop app looks like on a phone.
- **Land at 0.9×** shows the whole 1160×628 window at 1044×565 with an 18px
  margin either side, sitting on the obsidian stage.
- **Widen and dive both use ease-in-out** (gather → accelerate → brake), per the
  standing rule that large travel moves are not springs. Velocity is zero at
  every joint, so the take never judders: the widen brakes to 0 at f250, the
  camera is genuinely still for the whole 50-frame land, and the dive gathers
  from 0 at f300.
- **The camera is frozen for the full 50 frames before the dive.** A camera
  still moving under a match cut smears it. This freeze is not padding — it is
  the reason the crossover works.
- **The dive overshoots slightly and settles to 3.750 by f408**, then holds four
  frames flat. Without the small overshoot the last percent of the zoom leaves a
  border seam at the stage's rounded corner.
- `willChange: "transform"` on the camera wrapper, and the film renders at
  `--scale=2`. Text inside a continuously-animated scale wrapper trembles
  otherwise — a coherent 1px row snap plus a per-glyph sub-pixel wave. Do **not**
  also add `rotate(0.05deg)`; stacked with will-change it is harmful.
- The camera never touches the app chrome's internal layout. It is one transform
  on one wrapper.

---

## Device per element kind

Every kind of thing the script puts on screen, and the one device it uses.

### Authored type (there is almost none)

Only the outro status line. `riseStyle` from the vendored chrome — spring
`damping 200`, `durationInFrames 26`, opacity over 11f, blur 7→0 over 15f.

Note `riseStyle` translates on **Y**, which contradicts the standing "text
travels on X" rule. It is kept for exactly this one line because the travel is
14px landing inside 26 frames — comfortably above the ~0.5px/frame floor where
baseline snapping becomes visible — and because it is the app film's own
established device. No other authored type in the cut translates at all.

### Typed text (composer brief)

Per-character reveal on a monospace advance, ~1.6 chars/frame. The full string
width is reserved from frame 0 so nothing re-centres mid-write. The caret is a
solid block that **stops blinking and goes solid** before the send, and never
idles on an empty field.

### Chat bubbles (user brief, assistant line)

Enter on **X only**, 18px travel, spring `d30/k320/m1` with
`overshootClamping: true`. Opacity over 9f. Transform and opacity never share a
length: the travel lands at ~f14, the fade keeps the tail.

### The empty state clearing

Not a fade. `What should we make?` is **replaced**, not dissolved: it leaves on
a 6f opacity ramp while the user bubble is already travelling in. Two events
overlapping reads as one event, which is what a chat pane actually does.

### Activity rows (the cascade)

The film's main rhythm. Each row enters on X (14px, same spring, opacity 7f),
staggered with **compressing** gaps — 9f, 8f, 7f, 6f — because compressing
stagger reads as arrival and growing stagger reads as failure. Four rows across
f78–150.

The thread scrolls under the cascade as a **smooth ~10-frame eased glide** per
row, never an instant snap; overlapping glides compose additively.

### State dots

A dot flips amber → emerald as a **colour interpolation over 4 frames**. No
scale, no pulse, no ring. The spinner, where one is needed, is a glyph ramp
`·✢✳✶✺` on a 5-frame step — never a rotating or scaling shape.

### The diff

Red/green rows arrive **one at a time** on the same X device, 5f apart, under a
`clip-path` inset that opens downward. The `Edit src/Main.tsx` row's disclosure
is a height that is already reserved — no layout width or height animates
anywhere in this film.

### The permission card

Rises from `translateY(22px)` with a spring `d30/k320`, opacity over 8f. The
card is **flat and solid**, never translucent: `rgba(255,255,255,0.075)` over a
scrolling transcript lets the diff read straight through it. Its container gets
`overflow: hidden` and pins content with `flex-end`.

`Approve once` receiving the cyan is a 3f colour step with no scale — the film
never simulates a click, it simulates a choice having been made.

The card leaves **downward** on a 7f pow5 ease-in, i.e. its exit is shorter and
accelerating where its entrance settled. An exit is never an entrance reversed.

### The compile counter

`Compiling — {n}%` counts on an ease-out from 0 to 100 across f200–248, so it is
fast early and crawls at the end, the way a real bundler feels. It starts at the
first frame it is visible, not before.

### The preview going live

A `mask-image` radial flood, not a crossfade — when one layer must *become*
another, hand the pixels over with a mask. Radius runs 0→1 over 8 frames from
the stage centre.

### The mark

`RemocnMarkDraw`: outline runs on a pathLength-normalised dash over 44f, ink
floods on a separate later curve starting f26 over 30f. Geometry and opacity on
different lengths, as the component already does.

### The letterbox bands

No device. They never contain anything and never change. The stage colour is
constant `#141318` for all 450 frames.

---

## Boundary between every pair of scenes

There are eight boundaries. All eight are **hard cuts in the timeline and
invisible in the picture**, because the camera and the app state are continuous
across them. Every scene is fully composed at its own local frame 0 — none of
them is revealed by anything, so none of them may open on an empty or
half-assembled frame.

| # | boundary | frames | what happens at the seam | lead |
| --- | --- | --- | --- | --- |
| 1→2 | Typing → Send | 48 | none visible. The brief is mid-flight out of the composer; scene 2 renders it already travelling. | 10 |
| 2→3 | Send → Plan | 78 | none visible. `Thinking…` is already shimmering at scene 3's frame 0. | 8 |
| 3→4 | Plan → Approve | 150 | none visible. The amber `Bash` row is already placed; only the card is new. | 12 |
| 4→5 | Approve → Compile | 200 | none visible. Camera *starts* widening here — the first authored motion of the boundary is the camera, which belongs to neither scene. | 6 |
| 5→6 | Compile → Live | 250 | none visible. Camera brakes to a stop exactly here. | 0 |
| 6→7 | Live → Dive | 300 | none visible. Camera gathers from rest. | 0 |
| 7→8 | Dive → Landed | 412 | **the match.** Both surfaces are the same picture at the same inner frame; the outer camera hands off to the inner film at exactly 3.75×. | 0 |
| 8→9 | Landed → Lockup | 430 | none visible. The mark begins drawing **over** the still-running picture; the picture is never replaced by a card. | 0 |
| 9→1 | the wrap | 450→0 | **the loop.** The inner clock reaches 0 on frame 449, so the film's last frame is its own first frame. A match cut, not a restart. | — |

Leads are internal pre-rolls (`f = local + lead`) so a scene that a cut lands on
is already mid-assembly rather than starting from nothing. The first scene's
lead is 10 because **frame 0 must not be still** — the caret is already
travelling when the viewer arrives. Empty frames at frame 0 are the most
expensive mistake a short cut can make.

---

## The clock

`inner = (outer + 1) mod 450`

The preview mounts at f250 and the player joins the film **already running**.
Both the outer film and the preview render the **same component** — the session
is one component; the outer renders it fullscreen, the preview renders it at
`288 / 1080 = 0.2667` scale. One clock, so the crossover resolves to the same
inner frame on both sides and the hand-off is pixel-identical.

At f449 the inner clock reads 0. That is what makes the wrap a match cut.

Recursion caps at **depth 3**: at depth 3 the preview pane is 87px wide inside a
306px window and there is nothing legible left, so level 3 draws the compiling
state instead of a fourth session.

---

## Pace

| f0–200 | f200–300 | f300–450 |
| --- | --- | --- |
| 6.7s, dense, dead-still camera | 3.3s, one slow camera move, nothing else | 5.0s, one continuous acceleration |

The film front-loads all of its detail into a locked frame, then spends its back
half moving and showing almost nothing new. That contrast is the reveal: the
viewer stops reading and starts watching.

Nothing in the cut pulses, breathes, drifts or idles. Between the camera's
moves the frame is **perfectly still** — no Ken-Burns dwell drift.

---

## Verification this stage commits the build to

- Render a contact sheet and confirm **no black tile at any boundary**, and
  specifically that f300 and f370 are not empty.
- Byte-compare the frame at f370 against the inner film's own f371 at 3.75× —
  they must be identical, or the match is a double image.
- Confirm f449 and f0 are the same picture.
- Probe-colour pass (`--scale=0.1 --sequence`) to confirm each scene's true span
  rather than inferring it from frame counts.
- Ship render at `--scale=2 --gl=angle`. Not optional: fine-stemmed 12px UI type
  breaks up at 1× under H.264.


---

## Revised at build, on the evidence of a render

Two things in this document were wrong on screen and are corrected in the code.
Recorded here rather than quietly patched, because both were defensible in prose
and both read as broken.

1. **The dive was 70 frames and is now 112; the landed hold shrank from 60
   frames to 18.** The bottom of the recursion is pinned to frame 0 so the wrap
   stays a match cut — which means that once the dive lands, the picture is
   frozen. At the original timings that was ninety still frames, three seconds,
   with only a caret moving. The contact sheet showed it as six near-identical
   tiles in a row. Lengthening the push spends those frames on the one thing in
   the back half that is actually moving.

2. **The recursion cap draws the film's own frame 0, not a compiling card.**
   See video/script.md scene 8 — the inherited assumption that the deepest level
   would be an illegible sliver is false once the camera has landed.

Two smaller corrections, both from stills:

- The permission card is in **normal flow** under the row it is asking about,
  not pinned to the bottom of the pane. Pinned, it covered the amber `Bash` row
  and most of the diff — the viewer never saw the thing being approved.
- The `Edit` disclosure **closes** as the `Bash` row arrives. Left open, the
  transcript pushed the composer out of the pane for the whole approval beat,
  which reads as the app losing its input.

The thread does **not** scroll and needs no eased glide: with the diff closed,
nothing overflows the pane, so every item sits in a fixed slot and no row is
ever pushed.
