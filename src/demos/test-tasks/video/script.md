# Script — remocn studio TikTok

1080×1920 @ 30fps · **450 frames · 15.000s** · no voiceover, no music, no captions.
Reads sound-off. Loops: the last frame is the first frame.

Sources: `video/analysis.md`, `video/brand.md`, `video/assets/source-brief.md`,
`video/assets/source-SCRIPT.md`.

## What the film says

Nothing is narrated. The only words on screen are the app's own UI strings and
one typed brief. The argument is carried entirely by structure:

> The preview pane is not a mock. It compiles the project's own source — so the
> film playing inside it is the film you are watching.

One authored string in the whole cut, typed into the composer:
**`A vertical promo for remocn studio`**

Because the brief names *this* video, the dive at the end is a reveal rather
than a zoom. If the brief were a generic errand, the ending would be decoration.

## Framing (constant for scenes 1–6)

The app window is 1160×628 and is never re-stacked into a column — that would
draw an app that does not exist. The film **crops** instead: one camera holds
the window at 1.9×, the 520px chat pane filling frame width (520 × 1.9 = 988 in
1080), rail and preview pane running off both edges. The window band is 1193
tall in a 1920 frame, leaving ~360px of stage above and below.

Those bands stay **empty**. No hook caption, no label, no progress bar. They are
the letterbox, and the film has no line to say that the picture is not already
saying.

Stage `#141318` behind, app chrome `#09090b` — a hair apart, so the window reads
as a window. App UI type at 12px lands at ~23px on screen.

## Scenes

Nine beats. Each is a named component in `src/scenes/`; `src/Main.tsx` holds one
`Series` and nothing else.

---

### 1 · `Typing` — f0–48 · 1.600s

**Text on screen** — composer placeholder `Describe the scene you want to
build…`, being overtyped by `A vertical promo for remocn studio` (starts already
~⅔ complete, caret travelling). Chat pane empty state behind: **`What should we
make?`** and `Describe the video you want and Claude builds it as real Remotion
components in your project.` Composer pickers read `Auto` · `Opus 5` · `High`.
Title bar shows `Main` and a dimmed `Export`.

**Visual** — cold open, mid-action. Frame 0 is never still and never a title:
the caret is already moving when the viewer arrives. Camera locked at 1.9×.

---

### 2 · `Send` — f48–78 · 1.000s

**Text** — the brief leaves the composer and lands as a user bubble. The
`What should we make?` empty state clears. **`Thinking…`** holds on its shimmer.

**Visual** — one bubble rising into the thread; the empty state does not fade in
place, it is replaced. The composer returns to its placeholder.

---

### 3 · `Plan` — f78–150 · 2.400s

**Text** — assistant line types, then the action cascade in the product's real
grammar (tool name · target · state dot), one row at a time:

| row | state |
| --- | --- |
| `Read package.json` | emerald |
| `Write src/scenes/hook.tsx` | emerald |
| `Write src/scenes/lockup.tsx` | emerald |
| `Edit src/Main.tsx` | opens into a diff |

The `Edit` row unfolds a red/green `Series` diff — the real shape of this
project's `Main.tsx`, rows arriving individually.

**Visual** — the thread scrolls under the cascade. Rows enter on X. State dots
flip from amber to emerald as each finishes; nothing pulses.

> The paths are this project's actual files. That is what makes the recursion
> honest rather than a trick.

---

### 4 · `Approve` — f150–200 · 1.667s

**Text** — `Bash bun add @remotion/shapes` sits **amber**, because it cannot run
itself. The permission card rises with its four verbatim choices:

- **`Approve once`** — `Allow just this request`
- `Always allow this session` — `Don't ask again for this command this session`
- `Decline` — `Reject and let the agent continue`
- `Cancel turn` — `Stop the current turn`

**Visual** — the honest beat. `Approve once` lands in cyan `#00b8db`, the card
leaves, the amber dot flips emerald. This is the only moment the film shows the
tool waiting on a person, and it is kept because it is true.

---

### 5 · `Compile` — f200–250 · 1.667s

**Text** — in the preview pane: **`Building the project`**, then
**`Compiling — {n}%`** counting.

**Visual** — the camera begins to widen. The preview pane, until now off the
right edge, starts entering frame. Nothing else moves.

---

### 6 · `Live` — f250–300 · 1.667s

**Text** — none new. Pane headers `Projects` · `Preview` · `Sidecar` and the
dimmed `Export` become legible as the window is revealed whole.

**Visual** — the preview goes live and the camera lands on the full window, then
**freezes**. A camera still moving under the dive would smear the match, so it
stops before the dive begins, not during it.

The preview mounts here at f250 and joins the film **already running**:
`inner = (outer + 1) mod 450`. That is not arithmetic convenience — it is what a
preview does. You open a project and the loop is already going round.

---

### 7 · `Dive` — f300–412 · 3.733s

**Text** — none.

**Visual** — a seamless zoom into the preview pane's stage rect. Window chrome
grows past frame edge; the preview content scales up to fill 1080×1920. Both
sides run on **one clock**, so the crossover resolves to the same inner frame on
each and the cut is invisible.

---

### 8 · `Landed` — f412–430 · 0.600s

**Text** — none. Whatever the inner film is showing, which at this point is its
own scenes 7–8.

**Visual** — the preview simply keeps playing, now at full frame. What it is
playing is this film, at the point where it dives into its own preview. So the
viewer watches the same dive happen one level down.

Recursion caps at **depth 3**, and the cap draws **the film's own frame 0**,
held still.

REVISED AT BUILD, on the evidence of a render. The inherited brief assumed the
deepest level would be an unreadable 87px sliver and drew a compiling card
there. It is not: once the dive lands, every level below it fills the frame, so
whatever the cap draws is what the viewer stares at. The first render put
"Building the project" fullscreen across the entire back half. Frame 0 is the
honest terminator — the film wraps to it anyway, so at f449 the whole stack
collapses to exactly the picture frame 0 draws.

The cost is that the terminator is FROZEN. That is why the dive now runs 112
frames and the hold only 18: the push is the one thing still moving down there,
so the frames are spent on it rather than on a still. The caret keeps its own
clock and goes on blinking, which is what an idle preview really does.

---

### 9 · `Lockup` — f430–450 · 0.667s

**Text** — the mark, then **`early prototype · macOS`**.

**Visual** — the shipped single-path R rises over the tail, drawn with
`RemocnMarkDraw` (outline runs, ink floods after). It sits **over** the still
running inner film rather than replacing it — the picture never goes to a card.

The inner clock reaches **0 on the film's last frame**, so the wrap is a match
cut, not a restart.

---

## Timing check

| # | scene | frames | seconds |
| --- | --- | --- | --- |
| 1 | Typing | 0–48 | 1.600 |
| 2 | Send | 48–78 | 1.000 |
| 3 | Plan | 78–150 | 2.400 |
| 4 | Approve | 150–200 | 1.667 |
| 5 | Compile | 200–250 | 1.667 |
| 6 | Live | 250–300 | 1.667 |
| 7 | Dive | 300–412 | 3.733 |
| 8 | Landed | 412–430 | 0.600 |
| 9 | Lockup | 430–450 | 0.667 |
| | **total** | **450** | **15.000** |

Scenes 8 and 9 overlap visually — 9 is the lockup layered over 8's continuing
picture — but they are consecutive `Series.Sequence` beats, so the arithmetic
above is the timeline's.

## Constraints this script commits to

1. **Every string is lifted from the shipping app** except the typed brief.
   Provenance table in `video/brand.md`.
2. **Export is drawn dimmed and never demonstrated.** It ships disabled.
3. **No empty frame at any boundary.** Each scene is already composed at its own
   frame 0; entrances start before the cut on a lead.
4. **Text travels on X only.** Vertical entrances snap baselines and tremble.
5. **One accent, cyan.** Emerald/amber/red appear only as the product's own
   state colours on dots and diff rows.
6. **The letterbox bands stay empty** for the whole film.

## Open risk, carried from the brand stage

`previewStageRect()` must be recomputed for a vertical project — the vendored
helper is 16:9 and width-constrained. A 2px error renders as a visible double
image at the crossover, which would take scenes 6–9 with it.

Recorded fallback, and still only a fallback: give the preview a **different**
short film (the mark and a tagline card) and hard-cut back to the window at the
wrap. That keeps "the preview is real" and loses "this video, for instance" —
which is most of the episode.
