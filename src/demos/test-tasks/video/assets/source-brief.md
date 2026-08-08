Build episode 1 of the "The studio" TikTok series (1080x1920 @ 30fps, 15s, sound-off safe, loops): a remocn studio session that builds a vertical promo, and the promo turns out to be this video.

The series is new. `tut-07` is taken and this is not a tutorial — nothing is taught, a product is shown working — so it gets its own prefix rather than being filed under micro-tutorials. A series in this module exists only as a phrase in the catalog description, so the cost of opening one is a naming decision and nothing else.

## The argument

The 45-second demo cut (`src/demos/introducing-remocn-studio`) already found the one thing about this app that cannot be said, only shown: the preview pane is not a mock, it compiles the project's own source, so the film playing inside it can be the film you are watching. On a landscape 45-second spot that recursion is the fourth act. On a vertical 15-second one it should be the whole structure, because a short has room for exactly one idea and this is the strongest one the product has.

The brief typed into the composer is therefore `A vertical promo for remocn studio`. Not a generic errand — the project being built on screen has to be the thing on screen, or the dive at the end is just a zoom.

## Vertical framing

The window is 1160x628 and it stays 1160x628. Re-stacking the three panes into a column would draw an app that does not exist, and scaling the whole window to fit 1080 puts 12px UI type at 11px, which is unreadable on a phone. So the film crops: one camera holds the window at 1.9x with the chat pane filling the frame width (520 x 1.9 = 988 in a 1080 frame), and the rail and the preview pane run off both edges. That is what a screen recording of a desktop app on a phone actually looks like, and 12px type lands at 22.8px.

The window band is 1193 tall in a 1920 frame, so ~360px of stage sits above and below it. The stage is the brand obsidian `#141318` the app's own stylesheet comment points at, held a hair off the app's `#09090b` chrome so the window reads as a window. Nothing is parked in the empty bands — no hook caption, no label. The bands are the letterbox, and the film has no line to say that the picture is not already saying.

## Beats

| frames | beat |
| --- | --- |
| 0–48 | Cold open, mid-action: the composer is already two thirds through typing `A vertical promo for remocn studio` against the app's own placeholder, caret travelling. Frame 0 is never still and never a title. |
| 48–78 | The brief sends. User bubble lands, the "What should we make?" empty state clears, the shimmer "Thinking…" marker holds. |
| 78–150 | The assistant line types, then the action-line cascade in the product's real grammar — tool name, target, state dot: `Read package.json`, `Write src/scenes/Hook.tsx`, `Write src/scenes/Lockup.tsx`, then `Edit src/Main.tsx` opening into a red/green `Series` diff, one row at a time. |
| 150–200 | The honest beat. `Bash bun add @remotion/shapes` cannot run itself, so it sits amber while the approval card rises with its four verbatim choices. "Approve once" lands in cyan, the card leaves, the dot flips emerald. |
| 200–250 | The preview pane compiles: "Building the project", "Compiling — n%". The camera begins to widen. |
| 250–300 | The preview goes live and the camera lands on the whole window and freezes — a camera still moving under the dive would smear the match. |
| 300–370 | The dive into the preview rect. |
| 370–450 | Landed. The preview simply keeps playing at full frame, and what it is playing is this film, at the point where it dives into its own preview. It reaches frame 0 on the last frame of the outer film. The Remocn lockup rises over the tail. |

## The clock that makes the loop

The preview mounts at f250 and the player joins the film already running — `inner = (outer + 1) mod 450`. That is not a trick to make the arithmetic work, it is what a preview does: you open a project and the loop is already going round.

The consequence is the whole ending. At f449 the inner clock is 0, so the last frame of the film is its own first frame and the wrap is a match cut rather than a restart. And because the inner film at f370–449 is running its own f371–449, what plays fullscreen after the dive is the same dive, one level down, landing on the same frame 0.

Depth is capped at 3. At depth 3 the preview pane is 87px wide inside an 306px window inside the frame; there is nothing there to read, so the third level draws the compiling state instead of a fourth session and no one can tell.

## The one thing that has to be exact

Same three load-bearing facts as the demo, and all three are still load-bearing:

1. The session is ONE component. The outer film renders it fullscreen; the preview pane renders the same component at `previewStageRect().width / 1080`.
2. Both sides run on ONE clock, so the crossover resolves to the same inner frame on both.
3. `previewStageRect()` is pixel-exact. The project is vertical, so the preview stage is height-constrained: 544 tall inside the pane gives 306 wide, not the 16:9 rect the demo's helper computes — the helper needs a vertical variant, not a reused one. The two 1px pane handles get counted, header heights are border-box, and the window wears a box-shadow ring rather than a border. A 2px error renders as a visible double image at the crossover.

If the crossover cannot be made clean, the fallback is to give the preview a different short film — the mark and the tagline card — and take a hard cut back to the window at the wrap. That keeps "the preview is real" and loses "this video, for instance", which is most of the episode, so it is a fallback and not a plan.

## Inherited constraints

Vendored by `cp` from `src/demos/introducing-remocn-studio`: `chrome.tsx` (TitleBar, ProjectsPane, ActivityLine, PermissionCard, Composer, PreviewPane, AppWindow, PaneDivider), `theme.ts` (palette read off the app's `globals.css` `.dark` block, converted from oklch; Manrope, Geist, Geist Mono — the three faces the app actually serves), `logo.tsx` (the shipped single path from `components/studio/logo-mark.tsx`, never redrawn).

Every string on screen is lifted from the shipping app, per the provenance table in the demo's `SCRIPT.md`. Export is drawn in the title bar exactly as it ships — dimmed — and is never demonstrated, because it is still disabled. The one accent is the app's own `--sidebar-primary` cyan `#00b8db`; emerald, amber and red are state colours belonging to the product's output, not palette. No letter-spacing on authored text, no uppercase, no badges, no pills, no pulsing.

`music: none`, like every cut in this register. The episode is sound-off safe because it never had sound.
