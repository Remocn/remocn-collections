# Brand — efferd

Everything below was read off the **live compiled stylesheet** and the **public
registry**, not off a screenshot and not from memory. Sources are listed in
`analysis.md`. Code lives in `src/theme.ts`, `src/fonts.ts`,
`src/brand/logo-paths.ts`, `src/brand/Logo.tsx`.

## The mark is the motion language

The most useful thing about efferd's identity is that its logo is not a picture
of anything. It is a **stepped "E" assembled out of interlocking rectangular
tiles** — three arms stepping down to the right, joined by short rounded necks,
plus one detached square at the bottom left.

![mark](assets/mark.png)

A company that sells blocks has a logo made of blocks. So the film does not need
a metaphor for "components": **the tile is the mark's own unit**, and every card
that flies through frame is one of those tiles at product scale. This is the
same find recorded for Neon's dot lattice and LaunchFast's 45° streaks — the
brand had a motion language before anyone animated it.

Two structural facts, measured rather than assumed:

- The mark inside the lockup is **byte-identical** to the standalone `LogoIcon`.
  So in the outro the mark can hold perfectly still while the letters open — no
  hand-off, no matched translate.
- The wordmark's 8 paths are **not in reading order**. Resolved by measuring
  x-extents inside the 114-unit box: `[0,1]` = mark, then `2, 7, 3, 4, 5, 6`
  = e f f e r d. The first `e` starts at x 25.65 while the mark's stair runs to
  x 29.47 — **the mark and the first letter interlock**. That overlap is the
  logo, not a bug; nothing may "fix" it.

## Palette

Efferd is monochrome. There is no brand colour to spend — colour appears only
inside data, exactly where the product puts it. That restraint is the identity;
inventing an accent would be a different company's film.

**Dark (`.dark`) — the film's ground.**

| token | value | used for |
| --- | --- | --- |
| background | `#030303` | the room every tile flies through |
| card | `#0d0d0d` | every block surface |
| foreground | `#fcfcfc` | all type |
| muted-foreground | `#a1a1a1` | descriptions, table cells, captions |
| secondary | `#222222` | secondary buttons, badge fills |
| border | `rgba(255,255,255,0.11)` | every hairline, and there are many |
| input | `rgba(255,255,255,0.15)` | field outlines |
| destructive | `#ff6568` | negative deltas only |

**Chart colours (dark)** — the only saturated pixels in the film:
`--chart-1 #1447e6` · `--chart-2 #00bb7f` · `--chart-3 #f99c00` ·
`--chart-4 #ac4bff` · `--chart-5 #ff2357`. `dashboard-2` uses 1 and 2; the film
uses the same two in the same places.

**Light (`:root`)** is kept in `theme.ts` (`background #fafafa`,
`foreground #060606`, `card #fff`, `border #dedede`) because efferd ships a
theme toggle and its served default is light. The film reserves it for one beat.

Radius: `--radius: .65rem` → **10.4 px** at efferd's 16 px root, with the shadcn
ladder off it (`sm 6.4 · md 8.4 · lg 10.4 · xl 14.4`). Dashboard cards
deliberately override to `rounded-none` — the dashboard grid is square-cornered
and gapped by a 1 px border colour, which is why it reads as one sheet.

## Type

Confirmed from the served `<html class>` and the module classes it resolves to:

| variable | face | where |
| --- | --- | --- |
| `--font-sans` | **Geist** | body, every control, every block's own copy |
| `--font-mono` | **Geist Mono** | the `npx shadcn@latest add` line |
| `--font-outfit` | **Outfit** | headings, via the `.font-heading` class |

All three load through `@remotion/google-fonts` in `src/fonts.ts`.

Efferd's own H1 is worth copying exactly: `font-heading font-medium` with
`bg-linear-to-br from-foreground via-foreground/60 to-foreground bg-clip-text
text-transparent` — a headline that is *not flat white*, it dips to 60% in the
middle. Small, and it is the difference between "a headline" and "their
headline".

Weights in play: 500 for headline runs, 600/700 for the words efferd
bolds (`shadcn/ui`, `Busy`, `Smart`), 400 everywhere else. `tabular-nums` on
every figure in a dashboard card — their code sets it and the film needs it
anyway, because those numbers are going to be counting while the card leaves.

## Tone

From their own surface, not invented:

- **Dry and slightly funny about itself.** Their wall of love leads with
  *"This library is so bad! Don't use it!"* posted by efferd's own account.
- **Terse.** "Explore". "View All". "Get full Access". No paragraph anywhere is
  longer than two lines.
- **Show, don't claim.** The homepage is mostly the blocks themselves at small
  scale. The film should be the same: real blocks, real copy, real numbers.
- The line to land on is theirs: **"Less effort. More effect."**

## Assets

`video/assets/` holds the two rasterised references used to verify the geometry
by eye (`mark.png`, `wordmark.png`) and the extracted path data. The path data
that ships is `src/brand/logo-paths.ts`, generated directly from
`https://efferd.com/r/logo.json` so no glyph was ever retyped.

No remote images and no `staticFile`: this is a standalone project inside the
parent repo, so anything on screen is inline SVG or drawn.
