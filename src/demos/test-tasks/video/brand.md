# Brand — remocn studio

The brand is the product itself. Nothing here is invented: every value is read
off the app's own `globals.css` `.dark` block (converted from oklch) or its
`app/layout.tsx`, via the verified record in
`src/demos/introducing-remocn-studio/theme.ts`, which is vendored into
`video/assets/studio-theme.ts`.

Product: **remocn studio** — the local macOS desktop app,
`github.com/Remocn/remocn-studio`. Not the hosted `studio.remocn.dev` web
editor. Nothing in the film may imply a hosted product.

## Palette

Two backgrounds that must stay a hair apart — that gap is what makes the window
read as a window sitting on a stage.

| role | value | token |
| --- | --- | --- |
| the film's stage | `#141318` | remocn.dev warm obsidian |
| the app window's own bg | `#09090b` | `--background`, oklch(0.141 0.005 285.823) |
| card / popover / sidebar | `#18181b` | `--card` |
| muted / secondary / accent | `#27272a` | `--muted` |
| code surface | `#0d0d11` | `--code` |

Ink:

| role | value | token |
| --- | --- | --- |
| foreground | `#fafafa` | `--foreground` |
| muted foreground | `#9f9fa9` | `--muted-foreground` |
| faint | `rgba(250,250,250,0.42)` | — |
| border | `rgba(255,255,255,0.1)` | `--border` |
| input border | `rgba(255,255,255,0.15)` | `--input` |
| input surface | `rgba(255,255,255,0.075)` | `bg-input/50` |

**One accent, and only one:** cyan `#00b8db` (`--sidebar-primary`). Button fill
`#005f78` (`--primary`) with ink `#ecfeff`.

Three further colours exist but are **not palette** — they are state colours
belonging to the product's own output, and may only appear where the product
would show them (activity dots, diff rows):

- `#10b981` emerald — done
- `#f59e0b` amber — running / awaiting approval
- `#ff6467` red — `--destructive`, removed diff lines

## Type

The three faces the app actually serves, loaded through
`@remotion/google-fonts`:

- **Manrope** — `--font-heading`. Weights 400/500/600/700.
- **Geist** — `--font-sans`, all UI text. Weights 400/500/600.
- **Geist Mono** — every path, command and diff row. Weights 400/500.

Loaded inside the composition, never at module scope, and the tree is gated on
loaded — a face that silently falls back changes every measured width in the
chrome.

DEPENDENCY GAP: this project's `package.json` currently has only core Remotion.
`@remotion/google-fonts` must be added at build stage, pinned to the same
`4.0.481` as the rest.

## Radius

Derived the way `@theme inline` derives it from `--radius: 0.625rem`:
`lg 10`, `xl 14`, `2xl 18`, `3xl 22` (chat bubbles), `4xl 26` (cards, composer).

## The mark

The shipped single-path R letterform from `components/studio/logo-mark.tsx`,
inlined verbatim in `video/assets/logo.tsx`. **Never redrawn.** Two renderers
come with it: `RemocnMark` (static, `fill: currentColor`, as the app renders it
at `size-10` in the chat empty state) and `RemocnMarkDraw` (outline runs on a
pathLength-normalised dash, then ink floods on a separate later curve).

Standing rule from the module: every episode ends on the Remocn lockup.

## Tone

Sober, literal, unhurried. The product is shown working; nothing is claimed
over it.

Bans, all standing in this module:

- No voiceover, no music. Sound-off safe because it never had sound.
- No hook caption, no label parked in the letterbox bands.
- No badges, no pills, no uppercase, no letter-spacing on authored text.
- No pulsing, no attention-grabbing motion that the app itself does not make.
- No trailing periods on phrases; the closing card is the bare lockup.
- No exclamation, no superlatives, no "+"-suffixed numbers.

**Copy is not written, it is lifted.** Every string on screen comes verbatim
from the shipping app. The provenance table is in
`video/assets/source-SCRIPT.md`; the load-bearing ones for this cut:

| on screen | source |
| --- | --- |
| "What should we make?" | `chat-pane.tsx` empty state |
| "Describe the scene you want to build…" | `composer.tsx` placeholder |
| "Thinking…" | `thinking.tsx` |
| "Approve this command? Bash" | `lib/studio/permission.ts` |
| "Approve once" / "Allow just this request" | same |
| "Always allow this session" / "Don't ask again for this command this session" | same |
| "Decline" / "Reject and let the agent continue" | same |
| "Cancel turn" / "Stop the current turn" | same |
| "Building the project" / "Compiling — {n}%" | `preview-pane.tsx` |
| "Projects", "Preview", "Sidecar", "Export", `Main` | pane headers + `title-bar.tsx` |
| "Auto" / "Opus 5" / "High" | composer mode, model, effort pickers |

The one authored string is the brief typed into the composer: `A vertical promo
for remocn studio`.

Honesty constraints, inherited and still binding:

- **Export is never demonstrated.** It is drawn in the title bar exactly as it
  ships — dimmed — because it is still `disabled`.
- The outro states the status: **"early prototype · macOS"**.

## Assets in `video/assets/`

| file | what it is |
| --- | --- |
| `studio-theme.ts` | the palette + font loaders above, verbatim |
| `logo.tsx` | the shipped mark path and its two renderers |
| `chrome.tsx` | `TitleBar`, `ProjectsPane`, `Pane`, `PaneHeader`, `UserBubble`, `AssistantText`, `ThinkingMarker`, `ActivityLine`, `PermissionCard`, `Composer`, `PreviewPane`, `AppWindow`, `PaneDivider`, `riseStyle` |
| `source-SCRIPT.md` | the 45s demo's script — copy provenance + honesty constraints |
| `source-brief.md` | the prior brief for this exact episode (beat map, loop clock) |

Geometry that comes with the chrome and is not negotiable: `WIN_W 1160`,
`WIN_H 628`, `TITLEBAR_H 44`, `PANE_HEADER_H 40`, `RAIL_W 236`, `CHAT_W 520`,
`DIVIDER_W 1`, `PREVIEW_W 402`.

FLAG for the motion stage: `previewStageRect()` in the vendored `chrome.tsx` is
**16:9 and width-constrained** — it returns `370 x 208`. This project is
vertical, so the stage is height-constrained instead and the helper needs a
vertical variant, not a reuse. Two candidate readings disagree by 18px: the
prior brief says `544 tall → 306 wide` (available height = `628 − 44 − 40`,
ignoring the pane's `py-4`), while counting the padding the way the existing
helper does gives `512 tall → 288 wide`. This must be resolved against the
actual `Pane` markup before the dive is built — a 2px error renders as a
visible double image at the crossover.
