Build episode 5 of the "Engagement bait" TikTok series (1080x1920 @ 30fps, 14s, sound-off safe): a quiz — how many frames is this animation?

The whole video rests on the answer being true, so it is derived rather than chosen. `per-character-rise` runs each character over 21 frames and staggers them 1 frame apart, which makes its real duration `21 + (n - 1)` — a function of the string. The brief's "24 frames" is therefore only correct for a four-character headline, so the specimen is "Ship" and the film computes `CHAR_FRAMES + (HEADLINE.length - 1) * STAGGER` for the reveal and `ANSWER / 30` for the seconds line. Change the word and the reveal changes with it.

The same component plays three times — frozen at its 8th frame, at full speed, and at speed 0.16 — and the only prop that differs between them is `speed`. That is what makes the slow-mo admissible as evidence rather than a re-enactment. `distance` is raised to 92 for legibility at 210px type; it is a look, not a duration, and cannot move the answer.

The hook is the frozen in-between: at frame 8 every character sits between 44% and 62% risen, still staggered, still translucent — a frame nobody can look at comfortably, which is what keeps people watching. `Freeze` is mounted conditionally rather than inside a bounded Sequence, where it silently ignores its own `frame` prop (the TUT-04 trap).

Then six seconds of slow-mo with nothing else moving and no frame counter anywhere — a counter would answer the question and kill the comments — just a small "guess in the comments" line. The count lands dead centre with nothing else on screen, the unit arrives under it once it has stopped, and the sting replays the animation at full speed under the locked number with "0.8 seconds" beneath.

Two components in the brief were not usable: `value-swap` does not exist in the registry at all, and `backdrop` is a fill-plus-inset frame rather than a neutral stage. The landing needs no swap anyway — the unit simply arrives once the number has stopped.

`rolling-number` counts across 80% of its Sequence, and this one has to stay mounted through the sting, so `speed` sets the count's length: 135 × 0.8 ÷ 2.45 ≈ 44 frames. Left at speed 1 it counts for 108 and is still rolling when the replay starts under it.
