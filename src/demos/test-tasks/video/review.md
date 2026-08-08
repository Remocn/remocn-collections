# Review — remocn studio TikTok

Reviewed against `video/script.md` scene by scene, on rendered pixels rather
than on the source. Renders: `out/video.mp4` (scale 1, proof) and
`out/video-2x.mp4` (scale 2, ship). Contact sheets: `out/sheet.png`,
`out/sheet-tail.png`, `out/sheet-land.png`.

Notes are numbered. **Open** means it needs a decision from the person;
**closed** means it was found and fixed during build; **deferred** means the
person has explicitly parked it.

---

## Scene-by-scene check against the script

| # | scene | frames | present | reads as scripted |
| --- | --- | --- | --- | --- |
| 1 | Typing | 0–48 | yes | yes — f0 is composed and moving, brief two thirds down |
| 2 | Send | 48–78 | yes | yes — empty state replaced, not dissolved |
| 3 | Plan | 78–150 | yes | yes — four rows, compressing stagger, diff opens |
| 4 | Approve | 150–200 | yes | yes, after note 3 — amber row, card, cyan choice |
| 5 | Compile | 200–250 | yes | yes — counter runs, camera widens |
| 6 | Live | 250–300 | yes | yes — window whole, camera frozen |
| 7 | Dive | 300–412 | yes | yes — exact 3.75×, no seam at the landing |
| 8 | Landed | 412–430 | yes | see note 1 |
| 9 | Lockup | 430–450 | yes | yes — mark over the picture, never a card |

Duration: **450 frames, 15.000s** — matches the script exactly.
`ffprobe` confirms 1080×1920 @ 30fps, 450 frames.

Typecheck clean. No `TransitionSeries`, no transition device anywhere, as the
motion language specifies.

---

## Notes

### 1 · The wrap sharpens at scale 1 — but not at ship resolution

**Status: CLOSED by the ship render. Recorded because the scale-1 proof looked
alarming and a future session will re-measure it on the wrong file.**

Measured at both resolutions:

```
scale 1 (proof)   PSNR(f0, f429) = 27.1 dB   visible glyph-edge softening
scale 2 (ship)    PSNR(f0, f429) = 54.2 dB   indistinguishable
```

The nested film is rasterized at the device pixel ratio, so rendering at
`--scale=2` draws the terminator's type at high enough resolution that the
magnification costs nothing the eye can find. The wrap is a match cut on the
file that ships. No hand-over machinery is needed.

This is a second reason `--scale=2` is not optional here, beyond the usual one
about fine stems under H.264.

The analysis below was written against the scale-1 proof and is kept because it
localises *why* — and because if the terminator ever stops being frame 0, this
is the failure it would come back as.

The claim in the script is that frame 449 is frame 0, so the loop is a match cut
rather than a restart. Measured rather than assumed:

```
PSNR(f0, f429) = 27.1 dB      # f429 = the last frame before the lockup starts
```

The difference image (`out/loop-diff.png`) localises it exactly: **flat areas
are identical; every glyph edge has a symmetric halo.** That is resampling
softness, not a positional offset — a misalignment would show doubled outlines
shifted consistently in one direction. So the geometry is right to the pixel and
the rect maths held; what differs is sharpness.

The cause is structural. The terminator is rendered into a 288px-wide box and
then magnified 3.75×, so its type is resampled, while frame 0 draws the same
type natively. At the wrap the picture therefore **snaps into focus**.

If it ever needs fixing, the cheapest real fix is to draw the terminator
natively at full frame once the camera reaches full dive at f412, rather than
through the nested chain — that makes f429 pixel-identical to f0 by
construction, at the cost of moving the sharpening to the landing.

### 2 · The letterbox bands are empty for the full 15 seconds

**Status: CLOSED — approved as designed.**

This is what the script and motion language both call for, and I still think it
is right: the picture is already making the argument and a caption would make it
worse. But it is against TikTok reflex, and it is the kind of decision that is
cheap to reverse now and expensive later. Worth one look on a phone before it is
settled.

### 2b · Ship render settings

**Status: CLOSED — approved. `out/video-2x.mp4` is the final file.**

`out/video-2x.mp4` is rendered at `--scale=2 --crf=15 --x264-preset=slower
--gl=angle`, which is the house standard. `--scale=2` is not optional here: the
app's 12px UI type is the entire first half of the film, and at 1× fine stems
break up under H.264.

---

## Closed during build

These were found by rendering, not by reading, and are already fixed. Recorded
because each was defensible in prose and wrong on screen.

### 4 · The recursion cap drew a compiling card fullscreen — CLOSED

The inherited brief assumed the deepest level would be an illegible 87px sliver
and drew "Building the project" there. Once the dive lands, every level below
fills the frame, so that card was what the viewer stared at for the entire back
half. The cap now draws the film's own frame 0, which is also what makes the
wrap collapse correctly. See `src/film.tsx`.

### 5 · Ninety frozen frames after the dive landed — CLOSED

Pinning the terminator to frame 0 is what keeps the wrap a match cut, but pinned
means frozen. At the original timings that was three seconds of still picture;
the contact sheet showed six near-identical tiles in a row. The dive now runs
112 frames instead of 70 and the hold is 18 instead of 60, so the frames are
spent on the one thing still moving. The caret keeps its own clock. Beat map
updated in `src/beats.ts` and both documents.

### 6 · The permission card covered the thing being approved — CLOSED

Pinned to the bottom of the pane, the card sat over the amber `Bash` row and
most of the diff. It is now in normal flow, directly under the row it is asking
about.

### 7 · The diff pushed the composer out of the pane — CLOSED

With the `Edit` disclosure left open, the transcript overflowed and the composer
was clipped away for the whole approval beat, which reads as the app losing its
input. The disclosure now closes as the `Bash` row arrives — which is also what
the app does with a finished edit.

### 8 · The lockup scrim was too weak — CLOSED

At 0.72 the empty-state copy read straight through the mark and the two
competed. Now 0.9 — the picture sinks to a ground without ever going opaque, so
stripping the lockup still leaves frame 0 underneath.

---

## Verifications run

- Contact sheet across all 450 frames: **no black tile at any boundary**, no
  blank opening, no dead frame.
- f300 and f412 (the dive's two ends) are both composed and non-empty.
- The landing f404–420 inspected frame by frame: **no double image, no seam** at
  the crossover. The 3.75× rect maths held exactly.
- Loop match measured on pixels at both resolutions — see note 1. At ship
  resolution f429 and f0 are indistinguishable (54.2 dB).
- Duration and format confirmed with `ffprobe`.
- Typecheck clean (`tsc --noEmit`).

Not run, and worth doing if anything above changes: a probe-colour pass to
confirm each scene's true span. The `Series` is derived entirely from `BEATS`,
so inference is safe here in a way it usually is not.

---

## Sign-off

Approved. Every note above is closed; none was deferred.

- Note 1 closed on measurement — the wrap is a match cut at ship resolution.
- Note 2 closed as designed — the letterbox bands stay empty, no caption.
- Note 2b closed — `out/video-2x.mp4` at `--scale=2 --crf=15 --x264-preset=slower
  --gl=angle` is the final file.
- Notes 4–8 were found by rendering and fixed during build.

Ship file: `out/video-2x.mp4` — 2160×3840, 450 frames, 15.000s, 4.9 MB.
