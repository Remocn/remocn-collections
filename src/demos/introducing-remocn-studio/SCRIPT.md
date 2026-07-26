# SCRIPT — Introducing remocn studio

**VO_MODE: none — this video is wordless by design.**

Like every introducing cut in this repo's demo register, the spot carries no spoken
narration and no BGM: `music: none`. The app session speaks for itself — a chat pane
typing a real brief, action lines landing, an approval card that has to be answered, a
preview that goes live. A voiceover would only caption what the product already shows.

The `voiceover:` fields in STORYBOARD.md are therefore **implied** spoken lines — the shape
each beat is written in, kept on the frame as the design record of what the beat "says".
They are locked as on-screen pacing cues, not recorded audio:

1. Hook — "You know the video you want. Then you open a terminal."
2. Intro — "remocn studio: a local desktop app that turns 'I want a video' into a real
   Remotion project."
3. Session — "Open a folder, describe the video, and watch Claude write actual Remotion
   TSX into it."
4. Approval — "Edits inside your folder run. Commands ask."
5. Recursion — "Preview is the project's own. This video, for instance."
6. Truths / CTA — "Real TSX, not a spec. Your project, your Remotion version. Your Claude
   subscription — no API key."

If a narrated cut is ever needed, these six lines are the locked narration, already
cue-segmented for the reveal pacing.

## Copy provenance

Every string on screen is lifted verbatim from the shipping app, not invented:

| On screen | Source |
| --- | --- |
| "A local desktop app that turns "I want a video" into a real Remotion project." | `README.md` tagline |
| "What should we make?" | `components/studio/chat-pane.tsx` empty state |
| "Describe the video you want and Claude builds it as real Remotion components in your project." | same empty state |
| "Describe the scene you want to build…" | `components/studio/composer.tsx` placeholder |
| "Thinking…" | `components/studio/thinking.tsx` |
| "Approve this command? Bash" | `lib/studio/permission.ts`, reason `bash` |
| "Approve once" / "Allow just this request" | `lib/studio/permission.ts` |
| "Always allow this session" / "Don't ask again for this command this session" | same |
| "Decline" / "Reject and let the agent continue" | same |
| "Cancel turn" / "Stop the current turn" | same |
| "Building the project" / "Compiling — {n}%" | `components/studio/preview-pane.tsx` |
| "Projects", "Preview", "Sidecar", "Export", `Main` | pane headers + `title-bar.tsx` |
| "Auto" / "Opus 5" / "High" | composer mode, model and effort pickers |

The mark is the shipped single path from `components/studio/logo-mark.tsx`, inlined
verbatim in `logo.tsx` and never redrawn.

## Honesty constraints

- **Export is never demonstrated.** The button is drawn in the title bar exactly as it
  ships — dimmed — because it is still `disabled` in the app. The film ends its product
  argument on the live preview, which does work.
- **The outro states the status:** "early prototype · macOS".
- **This is the local desktop app**, `github.com/Remocn/remocn-studio` — not the separate
  hosted `studio.remocn.dev` web editor. Nothing in the film implies a hosted product.
