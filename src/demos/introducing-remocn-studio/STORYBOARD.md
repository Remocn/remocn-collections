# STORYBOARD — Introducing remocn studio

An introducing spot for remocn studio (`github.com/Remocn/remocn-studio`) — the local macOS
desktop app that turns a described video into a real Remotion project. The viewer already
knows Remotion exists and has probably bounced off its setup; after ~45 seconds they should
know: **you open a folder, describe the video in chat, Claude writes actual Remotion TSX
into it, commands ask before they run, and the preview plays your project — and the video
they are watching was made that way.**

## Product truth (from the repo README, `app/globals.css`, `components/studio/*`)

- **Audience** — developers who want motion graphics from code but do not want to hand-build
  a Remotion project, and Claude Code users who would rather see the preview than a terminal.
- **Pain / desire** — "I want a video" currently means `create-video`, a `Root.tsx`, a
  `<Composition>`, a studio process and a render command before a single frame exists.
- **Promise** — "A local desktop app that turns 'I want a video' into a real Remotion
  project."
- **Product role** — a Tauri v2 shell around `@anthropic-ai/claude-agent-sdk` and the remocn
  component set. Closer to a purpose-built Claude Code GUI than to a video editor: three
  panes (projects / chat / preview), one composition per project (`Main`), tool calls
  collapsed to action lines that expand into real diffs, split permissions (reads and writes
  inside the folder run; Bash and anything outside asks), and a preview that compiles the
  project's own source with the project's own renderer.
- **Proof** — the session itself: the brief typed, the files written, the diff, the approval
  answered, the preview going live — and then the preview turning out to be this film.
- **CTA** — `github.com/Remocn/remocn-studio`, with its status stated.

## Arc

**Demo Loop** — pain → product intro → one continuous demo cycle → the recursion payoff →
trust → CTA. The session is one unbroken shot across the whole demo cycle: the product is
best shown working, and the working surface IS the three-pane window.

## Register & rules

- **Length:** 1356 frames ≈ 45.2s @ 30fps, 1280×720.
- **Brand:** the app's own register, read off `app/globals.css`. The `.dark` tokens resolve
  to the shadcn neutral ramp — `#09090b` app chrome, `#18181b` panes and sidebar, `#27272a`
  muted slabs, hairline `white/10` borders, `#fafafa` ink, `#9f9fa9` muted ink. The film's
  STAGE is the remocn.dev brand obsidian `#141318` that the stylesheet's own comment points
  at; holding the two a hair apart is what makes the window read as a window on a stage.
  The ONE accent is `--sidebar-primary` cyan `#00b8db`. All other chroma is state-semantic
  and belongs to the product's own output: emerald `#10b981` (tool call done), amber
  `#f59e0b` (running), destructive `#ff6467` (removed diff rows).
- **Type:** the three faces the app serves — **Manrope** (`--font-heading`) for every spoken
  headline and card title, **Geist** for UI prose, **Geist Mono** for every path, command,
  diff row and the outro URL.
- **Logo:** the shipped single-path R from `components/studio/logo-mark.tsx`, inlined
  verbatim. It stroke-draws on a `pathLength`-normalised dash, then ink floods the glyph on
  a separate, later curve.
- **Anti-slop:** no letter-spacing on any authored text, no uppercase, no badges, no pills,
  no installation pills, no pulsing, no confetti, no swirl, no ripple. All app chrome is
  drawn in code, never screenshotted.
- **Backdrop:** flat `#141318` with one vignette held over every scene, so the six scenes
  read as one film.
- **Camera:** ONE physics camera over the session scene — keyframed scale + focus point,
  eased `bezier(0.5, 0, 0.18, 1)`. It opens on the whole window, dives to 1.5× on the chat
  pane so 12px UI type is legible, drifts down as the transcript grows, tightens to 1.55×
  for the approval, then pulls back to the whole window and **freezes** from local 516 to
  the end — a moving camera under the seamless-zoom would smear the match.
- **Transitions:** pane-split (NEW, once) → push-through → seamless-zoom → focus-pull ×2.
  No swirl, no ripple, no dissolve.
- **Music:** `music: none`. See SCRIPT.md.

## The one thing that has to be exact

The recursion only works if the dive is the *same pixels*, not a dissolve. Three things make
that true, and all three are load-bearing:

1. `IntroCard` is ONE component. Scene 2 renders it fullscreen; the preview pane renders the
   same component at `previewStageRect().width / 1280`; scene 4 renders it fullscreen again.
2. Both sides run on ONE clock. The preview uses `frame - PREVIEW_READY + FILM_LEAD`, the
   recursion scene uses `OFF_REC + frame - FILM_EPOCH + FILM_LEAD`; the offsets are the
   cumulative rail positions, so both resolve to the same inner frame at the crossover.
3. `previewStageRect()` is pixel-exact. The two 1px pane handles are counted, the header
   heights are `border-box`, and the window wears a `box-shadow` ring instead of a border —
   a 1px border would grow the window and shift the rect. **A 2px error here renders as a
   visible double image at the crossover.**

## The new transition — pane-split

The app is a `ResizablePanelGroup`: three panes divided by draggable hairline handles. The
transition cuts the outgoing frame along one of those handles and drives the halves apart,
the way a handle dragged past its limit would.

- The seam lights first — 3 frames of anticipation at 30fps — so the split reads as the
  app's own geometry giving way, not as a generic wipe.
- The halves are **shoved**, not glided: `bezier(0.5, 0, 0.75, 0.4)`.
- Opacity runs a shorter, separate curve, so the halves are gone before they finish
  travelling — never a matched pair.
- The incoming scene sits underneath the whole time, easing up from `0.965`, so the frame is
  never empty.

Used once, at the boundary where the terminal wall gives way to the product.

---

## Frame 1 — The terminal wall (0–190)

- scene: bare `#141318`. "You know the video you want." lands and leaves upward before
  "Then you open a terminal." arrives — never a crossfade. The second line does not get
  replaced: it dims in place as a mono wall builds under it — `npx create-video@latest`,
  `src/Root.tsx`, `src/Main.tsx`, a `<Composition>` tag, `npx remotion studio`, a render
  command, and a bundler bar stuck at 62%. The sentence turns into its own cost.
- voiceover: "You know the video you want. Then you open a terminal."
- duration: 6.3s
- transition_in: cut
- transition_out: **pane-split** — the wall is cleaved along a pane handle

## Frame 2 — The promise (166–316)

- scene: the mark stroke-draws itself on and floods with ink, "remocn studio" rises beneath
  it in Manrope 54, then the verbatim tagline lands at 20px muted. This exact card is the
  film that will be playing inside the app's preview later — it is one component, reused.
- voiceover: "remocn studio: a local desktop app that turns 'I want a video' into a real
  Remotion project."
- duration: 5s
- transition_out: **push-through** — the dive into the product

## Frame 3 — One continuous session (298–898)

The heart. One shot, one camera, no cuts.

- **local 0–30** — the window assembles: title bar (traffic lights, `remocn-launch`, the
  centred `Main` badge, the emerald Sidecar pill, the dimmed Export button), then the three
  panes stagger in left to right on springs.
- **local 30–98** — the camera dives to 1.5× on the chat pane. The empty state is up: the
  mark at 34px, "What should we make?", and the app's own sub-line.
- **local 76–128** — the composer types a real brief against the app's placeholder:
  "An intro for our launch — logo, three feature cards, a close."
- **local 128–190** — the user bubble lands, the empty state clears, the shimmer "Thinking…"
  marker holds, then the assistant line types itself.
- **local 206–300** — the action-line cascade, which is the product's actual grammar: the
  raw tool name, then the target, then a state dot. `Read package.json`, `Write
  src/scenes/LogoScene.tsx`, `Write src/scenes/FeatureCards.tsx`, then `Edit src/Main.tsx`
  opening into a real red/green `Series` diff, one row at a time.
- **local 322–426** — the honest beat. `Bash bun add @remotion/shapes` cannot run itself, so
  it sits amber while the approval card rises with its four verbatim choices. "Approve once"
  lands in cyan; the card leaves; the dot flips emerald and the install output unfolds.
- **local 418–456** — the preview pane compiles: "Building the project" / "Compiling — n%".
- **local 456–600** — the camera pulls back to the whole window and freezes. The preview is
  live and playing the intro card from Frame 2.
- voiceover: "Open a folder, describe the video, and watch Claude write actual Remotion TSX
  into it. Edits inside your folder run. Commands ask."
- duration: 20s
- transition_out: **seamless-zoom** into the preview rect

## Frame 4 — The recursion (868–1018)

- scene: the dive lands and the preview simply keeps playing, fullscreen — the same pixels,
  continuing, so it cannot be read as a cut. After it settles, one mono cyan line rises:
  "This one, for instance."
- voiceover: "Preview is the project's own. This video, for instance."
- duration: 5s
- transition_out: **focus-pull**

## Frame 5 — Three truths (1002–1202)

- scene: left-aligned at 190px, three Manrope 34 lines land one at a time, each preceded by
  a cyan hairline drawing itself out to 34px: "Claude writes real TSX, not a spec." / "Your
  project. Your Remotion version." / "Your Claude subscription. No API key."
- voiceover: "Real TSX, not a spec. Your project, your Remotion version. Your Claude
  subscription — no API key."
- duration: 6.7s
- transition_out: **focus-pull**

## Frame 6 — Outro (1186–1356)

- scene: the mark draws on once more, "remocn studio" in Manrope 50,
  `github.com/Remocn/remocn-studio` in Geist Mono beneath it, and — above a hairline rule —
  the honest status: "early prototype · macOS".
- voiceover: —
- duration: 5.7s
- transition_out: end
