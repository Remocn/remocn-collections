# Audio — synthesised from the beat map

`scripts/make-audio.ts` → `public/soundtrack.wav`, mounted by one `<Audio>` in
`Main.tsx`. Regenerate with:

```bash
bun run scripts/make-audio.ts
```

## Why it is a script and not a music file

The script `import`s `BEATS` from `src/timeline.ts` — the same file the picture
derives its Sequence starts from. There is exactly one source of truth for when
things happen, so **the score cannot drift from the cut**. Retime a beat, re-run
one command, and every hit moves with it.

A track scored by ear against a 40-second edit goes out of sync the first time a
`life` changes, and this edit has already been retimed four times.

## The tempo was searched for, not chosen

The gaps between the film's landings are **38, 84, 52, 84, 42, 102, 48, 84, 72,
72, 52, 84, 54, 84, 52, 102** frames, and the first version of this score
concluded no BPM could fit them and refused to put anything on a grid.

That was wrong, and it was wrong because it was reasoned instead of measured.
Scoring every tempo from 84 to 140 BPM at every phase against the seventeen
landings finds one that fits startlingly well:

```
104 BPM, phase 15 frames → 13 of 17 landings within 2 frames of a beat
                            mean error 2.05 frames (68 ms)
```

The cut is *already* broadly on a 104 BPM grid. So a driving beat locks to the
picture instead of fighting it — which is the entire reason there are drums
here at all. At the wrong tempo they would have been unusable, and the "no
grid" conclusion would have stood.

Measured on the finished file, envelope autocorrelation:

| period | strength |
| --- | --- |
| bar, 2.308 s | **6.43** |
| beat, 0.577 s | **5.71** |
| eighth, 0.288 s | 4.32 |
| off-grid, 0.44 s | 0.59 |

## Two clocks

**The hits run on the film's clock** — every landing, whip and launch is placed
from its frame number.

**The music runs on the 104 BPM grid**, i–VI–III–VII in A minor (Am · F · C ·
G), two bars a chord. The two agree most of the time by construction and drift
apart the rest, which is what keeps it from sounding mechanical.

They are tied together twice: by that shared grid, and by **ducking** — the bed
dips under every landing and recovers on a compressor-shaped curve, so the
music breathes with the edit without being enslaved to it.

## No dropouts

The version before this one had a bed, but the bed was a *drone* — one
unchanging chord with a slow filter on it — and a drone is not music. Between
hits it just sat there, which is exactly the stagnation it was meant to
prevent. Measured on the current mix, inside the film's span:

| | |
| --- | --- |
| quietest 50 ms window | **−26.8 dB** |
| median | −17.2 dB |
| peak | −2.9 dB |
| windows below −32 dB | **0 of 769** |

Range for the hits to punch through, and nowhere for the sound to fall out.

## The palette

Near-black and monochrome, like the film. A minor throughout.

**The bed** — the 104 BPM grid:

| voice | what it is |
| --- | --- |
| **pad** | the chord, three partials a note, half-second attack, releases overlapping the next chord so there is never a seam; a filter breathing at 0.037 Hz |
| **kick** | 50 Hz with a fast pitch drop. Four-on-the-floor in the full sections, 1-and-3 elsewhere, with a push on the last eighth of every full bar |
| **hats** | one-pole high-passed noise — metal, not hiss. Sixteenths with accents in the full sections, eighths otherwise, an open hat on the last eighth of every other beat |
| **clap** | three fast taps and a filtered body, on 2 and 4, full sections only |
| **bass** | a **sixteenth-note pattern**, not one note a bar: `1 . 1 . 5 . 1 2 . 1 . . 5 . 2 .`. This is where most of the groove lives |
| **arp** | sixteenths where the arrangement asks, eighths where it does not, and **a six-step figure against the bar** either way so it walks through and never resolves to the same note twice running. A four-step pattern in 4/4 is a loop you hear; a six-step one is movement |

**The hits** — the film's clock:

| voice | what it is | where |
| --- | --- | --- |
| **thock** | dull 66 Hz thud, pitch dropping from 2.4× in 45 ms | every slab landing (`start + 13`) |
| **bell** | three partials with separate decays — a mallet, not a chime | every text break |
| **air** | noise through a bandpass whose centre sweeps up | under every whip and every launch |
| **subDrop** | sine sliding 90 → 32 Hz | under every launch |
| **tick** | 60 ms filtered click | tiles seating, terminal lines, counters running |

Two decisions that carry the structure:

- **Slabs and breaks do not sound alike.** The picture drops the card at a
  break, so the score drops the thud and rings a bell instead. You can hear the
  shape of the edit with your eyes shut.
- **The seven breaks walk up the A-minor pentatonic** — 220, 261.63, 293.66,
  329.63, 392, 440, 523.25 Hz, in cut order. That rising line is the only melody
  in the film and it is made entirely of the film's own structure.

## The beats that score themselves

- **The opener** — one click per tile as it seats, then a thud when the mark is
  whole, then it goes.
- **The mark swap** — six clicks as the tiles fire out, six small thuds as they
  snap back. This is the beat that sounds like what the product *is*.
- **The dashboard** — a quiet tick every 3 frames for as long as the counters
  and bars are running, and it stops when they leave.
- **The install** — a typing texture every 2 frames under the command, then a
  tick on each of the five check lines.
- **The lockup** — the mark rises, the letters open, and a four-note chord
  resolves over 2.3 s so the last of it lands *under* the final frame instead of
  being cut off mid-ring. The picture arrives at stillness; so does the score.

## Arrangement

One table, `sectionFor(bar)`, holds the energy of the whole track. Measured on
the bed stem alone, in the kick-and-bass band:

| bars | section | kick+bass |
| --- | --- | --- |
| 0–1 | intro — kick on 1 and 3, no hats | −29.0 dB |
| 2–3 | hats in | −24.7 dB |
| 4–7 | full — four-on-the-floor, 16th hats, clap | −17.8 dB |
| **8** | **the drop** | **−37.0 dB** |
| 9–13 | fullest | −14.9 dB |
| 14+ | thinning | −23.1 dB |

**+14 dB of build** into the first full section and a **22 dB drop**. The drop
falls across the tail of the wordless mark-swap beat and lifts exactly as the
integrations slab lands — the biggest musical gesture in the score sits on the
film's only wordless picture gesture.

**A drop is not a dropout.** The pad never stops, and a bar-long riser takes
over: during that bar the high band *rises* to −46.5 dB, louder than any other
section. It lifts rather than falling silent.

At the lockup the grid is abandoned and everything stops on the film's frame —
after forty seconds on its own clock, the score snaps to the picture to end.

The bed is in within 0.9 s: the picture opens with tiles already in the air, so
the score cannot spend two seconds arriving.

## Mastering

A `TRIM` of 0.72 before a `tanh` soft clip at 1.05, then peak-normalised to
−1 dBFS. The trim is the whole reason the limiter behaves: with the drums added
at full level the mix arrived **4.1 dB over** and `tanh` was pulling transients
down by four decibels, which is compression, not glue. Trimming first and
normalising after changes nothing about the final loudness and everything about
how hard the limiter works.

The script prints what it is actually doing:

```
pre-limiter peak 1.3 dBFS · soft-clip touches 0.02% of samples
```

If that percentage climbs past a fraction, lower `TRIM` — not the drive.

`STEMS=1 bun run scripts/make-audio.ts` also writes `out/stem-bed.wav` and
`out/stem-hits.wav`. That exists because the mixed file cannot answer "is the
drop actually dropping": the film's own hits keep playing through it, so a
measurement of the mix reported the bed still present when it was 22 dB down.

Deterministic noise from a seeded PRNG — `Math.random()` would make every
regeneration a different mix and every re-render a different file.

## Format

48 kHz 16-bit stereo WAV, 7.9 MB. WAV rather than MP3 or AAC as the *source* on
purpose: both carry encoder priming delay, and this is a piece whose entire
value is that a hit lands on the frame it was written for.

## The one sync number, measured

The source WAV is frame-exact by construction — every event's sample offset is
computed from its frame number. The rendered **MP4 is not**, and this was
measured rather than assumed:

| check | result |
| --- | --- |
| envelope cross-correlation, WAV vs the MP4's AAC track, 1 ms resolution | peak at **+43 ms**, correlation **0.967** |
| audio track's edit list | `media time: 0` — **no priming skip declared** |

43 ms is 2048 samples at 48 kHz: textbook AAC-LC encoder delay, uncompensated
by the container. So in the delivered file every hit sits **1.3 frames late**.

**It is deliberately not compensated, and that is a judgement call worth
knowing about.** Shifting the score 43 ms earlier at generation would cancel it
in the MP4 — and would make the Studio preview, which plays the WAV directly,
43 ms *early*. Those two errors are not equivalent: the ear tolerates audio
lagging picture far better than leading it (ITU-R BT.1359-1 puts detectability
at about +45 ms late against −25 ms early). +43 ms late is inside the tolerance
in the forgiving direction; −43 ms early in the preview would be outside it in
the unforgiving one.

If it turns out to be audible on a real listen, the lever is one constant: add a
`LATENCY_MS = -43` offset to `at()` in `scripts/make-audio.ts` and accept the
early preview. Do not fix it by post-processing the MP4 — the next
`remotion render` would put it straight back.
