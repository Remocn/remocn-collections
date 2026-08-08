# Analysis — remocn studio TikTok

Status: **hypothesis, unconfirmed.** I asked the person to pick an angle, a
duration and a location; the session returned no answer, so everything below is
my reading of the material plus stated assumptions. Anything marked ASSUMPTION
is mine to be overruled on before the brand stage starts.

## Topic

remocn studio — the desktop app that previews a Remotion project live and
exports it. The video is a promo for the app, not a tutorial about Remotion.

## Goal

One idea, shown rather than said: **the preview pane is not a mock.** It
compiles the project's own source, so the film playing inside it can be the film
you are watching. Everything else the app does (chat composer, agent action
lines, tool approval, compile, export) exists in the cut only as the machinery
that gets us to that reveal.

The viewer should come away able to state one thing: *you describe a video, and
the thing that plays back is the real project, running.*

ASSUMPTION — angle. Two weaker alternatives were offered and are recorded here
so a reopened session knows they were considered and not chosen:

- *prompt → video in 15s*: same session, no recursive ending. Lower risk, but
  the ending is the only part a viewer would repeat to someone else.
- *one feature, close up*: e.g. only the approval card. Too small to carry a
  standalone promo.

## Audience

TikTok, vertical, sound-off, mid-scroll. Developers and design-engineers who
already know what a video editor is and do not know that this one is a
compiler. No prior remocn knowledge assumed; nothing on screen may depend on
having seen another episode.

Register matches the existing 30-episode TikTok module in `src/tiktoks`: no
voiceover, no music, no hook caption, no badges or pills, no uppercase, no
letter-spacing on authored text. Sound-off safe because it never had sound.

## Target duration

ASSUMPTION: **15s — 450 frames @ 30fps, 1080x1920.** Matches the register of
every other episode in the module and matches the beat map the source brief was
written against. The film loops: last frame reads as the first.

## Where it is built

ASSUMPTION: **here**, in `src/demos/test-tasks` — a standalone remocn studio
project, already scaffolded at 1080x1920 with a single `Main` composition
(`src/Root.tsx`), a `theme.ts`, and two placeholder scenes under `src/scenes`
that will be replaced. The alternative was to file it as episode 1 of a new
"The studio" series inside `src/tiktoks`, which would add a catalog entry and a
Linear ticket; that is a packaging decision and can still be done after the cut
exists.

## Sources this draws on

All of these are in the repo, none of it is invented:

| source | what it gives |
| --- | --- |
| `src/tiktoks/st-01-preview-is-the-film/prompt.md` | The full prior brief for exactly this video: argument, vertical framing maths, a 9-row beat map, the `inner = (outer + 1) mod 450` loop clock, the depth-3 cap, and the stated fallback. Primary source. |
| `src/demos/introducing-remocn-studio/SCRIPT.md` | The 45-second landscape demo cut. Holds the provenance table — every on-screen string lifted from the shipping app. |
| `src/demos/introducing-remocn-studio/chrome.tsx` | `TitleBar`, `ProjectsPane`, `ActivityLine`, `PermissionCard`, `Composer`, `PreviewPane`, `AppWindow`, `PaneDivider`. To be vendored by `cp`, not rewritten. |
| `src/demos/introducing-remocn-studio/theme.ts` | Palette read off the app's own `globals.css` `.dark` block, converted from oklch. Manrope, Geist, Geist Mono — the three faces the app actually serves. |
| `src/demos/introducing-remocn-studio/logo.tsx` | The shipped single-path logo mark, copied from `components/studio/logo-mark.tsx`. Never redrawn. |
| `src/demos/test-tasks/src/*` | The scaffold this is built into: one `Main` composition, `Series`, scene-per-file, `theme.ts`. |
| `LESSONS.md` / `video-lessons` skill | Standing production rules — text travels on X, no empty frame at a boundary, fonts load inside the composition. |

## Known constraints carried in from those sources

Recorded now because they shape the brand and motion stages, not just the build:

1. **The app window does not get re-stacked.** It is 1160x628 and stays 1160x628
   — restacking three panes into a column would draw an app that does not
   exist. The film crops instead: the camera holds the window at ~1.9x with the
   chat pane filling frame width, rail and preview running off both edges. That
   is what a screen recording of a desktop app looks like on a phone, and it
   puts the app's 12px UI type at a readable ~23px.
2. **The vertical preview rect is not the demo's rect.** This project is
   vertical, so the preview stage is height-constrained — the existing helper
   computes a 16:9 rect and needs a vertical variant. A 2px error renders as a
   visible double image at the crossover.
3. **One component, one clock.** The session is a single component; the outer
   film renders it fullscreen and the preview pane renders the same component
   scaled. Both run on one clock so the crossover resolves to the same inner
   frame on both sides.
4. **Export is drawn dimmed and never demonstrated** — it ships disabled.
5. Recursion depth caps at 3; below that there is nothing legible left to draw.

## Open questions for the person

1. Confirm the angle, the 15s duration and building it here rather than in
   `src/tiktoks`.
2. If the recursive crossover cannot be made pixel-clean, the recorded fallback
   is to give the preview a *different* short film (mark + tagline card) and hard
   cut back to the window at the wrap. That keeps "the preview is real" and loses
   "this video, for instance" — which is most of the episode. Confirm that this
   stays a fallback and not a plan.
